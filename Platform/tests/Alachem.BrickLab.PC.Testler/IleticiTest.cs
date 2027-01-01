using System.Diagnostics;
using System.Net;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Http;

namespace BrickLab.PC.Testler;

public sealed class IleticiTest : IAsyncLifetime
{
    const int Kapi = 24950, PiKapi = 24951; const string Koken = "http://localhost:24950";
    static readonly X509Certificate2 Iyi = SahtePi.Sertifika();
    readonly string _kok = Path.Combine(Path.GetTempPath(), "bricklab-pc-test-" + Guid.NewGuid().ToString("N"));
    readonly List<IAsyncDisposable> _acik = []; readonly List<IDisposable> _kapat = []; int _ayarAcildi;
    readonly HttpClient _i = new(new SocketsHttpHandler { UseProxy = false, UseCookies = false, AllowAutoRedirect = false }) { BaseAddress = new(Koken), Timeout = TimeSpan.FromSeconds(30) };

    public Task InitializeAsync() { Directory.CreateDirectory(_kok); return Task.CompletedTask; }
    public async Task DisposeAsync() { _i.Dispose(); foreach (var a in _acik) await a.DisposeAsync(); foreach (var k in _kapat) k.Dispose(); Directory.Delete(_kok, true); }

    async Task<SahtePi> Pi(X509Certificate2? s = null, int kapi = PiKapi) { var p = await SahtePi.Ac(kapi, s ?? Iyi); _acik.Add(p); return p; }
    async Task Iletici(string? hedef = "https://localhost:24951", X509Certificate2? kok = null, bool guven = true, Sinirlar? sinir = null, Func<string?>? eksik = null)
    {
        var pem = Path.Combine(_kok, "kok.pem"); File.WriteAllText(pem, (kok ?? Iyi).ExportCertificatePem());
        var ayar = new PcAyar(_kok, Kapi, hedef is null ? null : Adres.Coz(hedef, true), true, guven ? pem : null);
        var bag = new Baglanti(ayar, sinir, eksik); var i = new Iletici(ayar, bag, new Gunluk(_kok), () => _ayarAcildi++); await i.AcAsync(); _acik.Insert(0, i); _kapat.Add(bag);
    }
    static HttpRequestMessage Istek(HttpMethod y, string yol, HttpContent? g = null, string? koken = Koken, params (string, string)[] ek)
    {
        var m = new HttpRequestMessage(y, yol) { Content = g }; if (koken is not null) m.Headers.Add("Origin", koken);
        if (y != HttpMethod.Get) m.Headers.Add("X-BrickLab", "1"); foreach (var (a, d) in ek) m.Headers.TryAddWithoutValidation(a, d); return m;
    }
    async Task<(int Kod, JsonObject J)> Al(HttpRequestMessage m) { using var r = await _i.SendAsync(m); var s = await r.Content.ReadAsStringAsync(); return ((int)r.StatusCode, s.StartsWith('{') ? (JsonObject)JsonNode.Parse(s)! : []); }
    async Task<string> Durum() => (string)(await Al(Istek(HttpMethod.Get, "/pc/durum"))).J["durum"]!;

    [Fact] public async Task GirisCerezi_CevrilirVeGeriGider()
    {
        var pi = await Pi(); await Iletici();
        using var r = await _i.SendAsync(Istek(HttpMethod.Post, "/api/hesap/giris", new StringContent("{}", Encoding.UTF8, "application/json")));
        var c = Assert.Single(r.Headers.GetValues("Set-Cookie"));
        Assert.StartsWith("bricklab_oturum=abc%2B123;", c); Assert.Contains("httponly", c); Assert.Contains("samesite=strict", c); Assert.Contains("max-age=2592000", c); Assert.DoesNotContain("secure", c);
        Assert.False(r.Headers.Contains("Access-Control-Allow-Origin")); Assert.False(r.Headers.Contains("Server")); Assert.Equal("nosniff", r.Headers.GetValues("X-Content-Type-Options").Single());
        await Al(Istek(HttpMethod.Get, "/api/listeler?x=1", null, Koken, ("Cookie", "baska=9; bricklab_oturum=abc%2B123"), ("Authorization", "Bearer x"), ("X-Forwarded-For", "1.2.3.4"), ("Tailscale-User-Login", "a@b"), ("Forwarded", "for=1")));
        var g = pi.Istekler.Last(); Assert.Equal("/api/listeler?x=1", g.Hedef);
        Assert.Equal("__Host-bricklab_oturum=abc%2B123; bricklab_oturum=abc%2B123", g.Baslik["Cookie"]);
        Assert.Equal("localhost:24951", g.Baslik["Host"]); Assert.Equal("https://localhost:24951", g.Baslik["Origin"]); Assert.Equal(Surum.Bu, g.Baslik["X-BrickLab-Surum"]);
        foreach (var x in new[] { "Authorization", "X-Forwarded-For", "Tailscale-User-Login", "Forwarded", "traceparent" }) Assert.False(g.Baslik.ContainsKey(x), x);
    }

    [Fact] public async Task SifremiUnuttum_SunucuyaGecer_EskiVeKapaliSunucuAnlasilir()
    {
        var pi = await Pi(); string govde = ""; var kod = 200; await Iletici();
        pi.Ozel = async c => { govde = await new StreamReader(c.Request.Body).ReadToEndAsync(); c.Response.StatusCode = kod; await c.Response.WriteAsJsonAsync(new { ok = kod == 200 }); };
        StringContent G() => new("{\"username\":\"ada\"}", Encoding.UTF8, "application/json");
        foreach (var y in new[] { "/api/sifre/unuttum", "/api/sifre/yenile" }) { govde = ""; Assert.Equal(200, (await Al(Istek(HttpMethod.Post, y, G()))).Kod); Assert.Equal((y, "{\"username\":\"ada\"}"), (pi.Istekler.Last().Hedef, govde)); }
        Assert.Equal(403, (await Al(Istek(HttpMethod.Post, "/api/sifre/unuttum", G(), "https://kotu.net"))).Kod);
        foreach (var k in new[] { 401, 404 }) { kod = k; Assert.Equal(k, (await Al(Istek(HttpMethod.Post, "/api/sifre/unuttum", G()))).Kod); }   // arayüz "Sunucunun güncellenmesi gerekiyor." der
        await pi.DisposeAsync(); _acik.Remove(pi); var (sonKod, j) = await Al(Istek(HttpMethod.Post, "/api/sifre/unuttum", G())); Assert.Equal(502, sonKod); Assert.NotEmpty((string)j["error"]!);
    }

    [Fact] public async Task CikisCerezi_Siler() { await Task.CompletedTask; Assert.Contains("expires=Thu, 01 Jan 1970", Iletici_Cevir("__Host-bricklab_oturum=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/")); Assert.Null(BrickLab.PC.Iletici.CerezCevir("baska=1; path=/")); }
    static string Iletici_Cevir(string s) => BrickLab.PC.Iletici.CerezCevir(s)!;

    [Fact] public async Task BuyukYanitVeGovde()
    {
        await Pi(); await Iletici();
        var b = await _i.GetByteArrayAsync("/api/buyuk"); Assert.Equal(40 << 20, b.Length); Assert.All(new[] { b[0], b[^1] }, x => Assert.Equal(7, x));
        using var r = await _i.SendAsync(Istek(HttpMethod.Post, "/api/yansit", new ByteArrayContent(new byte[16 << 20]))); Assert.Equal((16 << 20).ToString(), await r.Content.ReadAsStringAsync());
        Assert.Equal(413, (await Al(Istek(HttpMethod.Post, "/api/yansit", new ByteArrayContent(new byte[18 << 20])))).Kod);
        // Güncelleme paketi bu sınırın dışındadır; yalnız o yol ve PUT
        Assert.NotEqual(413, (await Al(Istek(HttpMethod.Put, "/api/guncelleme/paket", new ByteArrayContent(new byte[18 << 20])))).Kod);
        Assert.Equal(413, (await Al(Istek(HttpMethod.Post, "/api/guncelleme/paket", new ByteArrayContent(new byte[18 << 20])))).Kod);
        // Boyu söylenmeyen büyük gövde de sınırda kesilir
        var parca = Istek(HttpMethod.Post, "/api/yansit", new StreamContent(new MemoryStream(new byte[18 << 20]))); parca.Headers.TransferEncodingChunked = true;
        try { Assert.Equal(413, (await Al(parca)).Kod); } catch (HttpRequestException) { } // sunucu yüklemeyi yarıda kapatabilir
    }

    [Fact] public async Task YanitSiniriVeYarimYanit()
    {
        await Pi(); await Iletici(sinir: new() { Yanit = 1 << 20 });
        Assert.Equal(502, (await Al(Istek(HttpMethod.Get, "/api/buyuk"))).Kod);
        await Assert.ThrowsAnyAsync<HttpRequestException>(() => _i.GetStringAsync("/api/yarim"));
    }

    [Fact] public async Task CanliBaglanti_GecikmezVeIkiYandaKapanir()
    {
        var pi = await Pi(); await Iletici();
        var s = Stopwatch.StartNew(); var r = await _i.SendAsync(Istek(HttpMethod.Get, "/api/canli"), HttpCompletionOption.ResponseHeadersRead);
        Assert.True(s.ElapsedMilliseconds < 290, "başlık bekledi: " + s.ElapsedMilliseconds); Assert.Equal("text/event-stream", r.Content.Headers.ContentType!.MediaType);
        using (var o = new StreamReader(await r.Content.ReadAsStreamAsync()))
            for (var n = 0; n < 5;)
                if (await o.ReadLineAsync() is { Length: > 0 } x) { var gecikme = DateTimeOffset.Now.ToUnixTimeMilliseconds() - long.Parse(x.Split(' ')[2]); Assert.True(gecikme < 150, "gecikme " + gecikme); n++; }
        r.Dispose(); await pi.CanliBitti.Task.WaitAsync(TimeSpan.FromSeconds(5));
    }

    [Fact] public async Task CanliBaglanti_PiGidinceKapanir_GeriGelinceCalisir()
    {
        var pi = await Pi(); await Iletici(); Assert.Equal("bagli", await Durum());
        using var r = await _i.SendAsync(Istek(HttpMethod.Get, "/api/canli"), HttpCompletionOption.ResponseHeadersRead); using var g = await r.Content.ReadAsStreamAsync(); Assert.True(await g.ReadAsync(new byte[10]) > 0);
        await pi.DisposeAsync(); _acik.Remove(pi);
        await Assert.ThrowsAnyAsync<IOException>(async () => { var b = new byte[4096]; using var sure = new CancellationTokenSource(8000); while (await g.ReadAsync(b, sure.Token) > 0) { } });
        var (kod, j) = await Al(Istek(HttpMethod.Get, "/api/ayar")); Assert.Equal(502, kod); Assert.Equal("pi-yanit-yok", (string)j["kod"]!); Assert.NotEqual("", (string)j["hata"]!);
        Assert.Equal(200, (await Al(Istek(HttpMethod.Get, "/"))).Kod); // arayüz yine açılır
        await Pi(); Assert.Equal(404, (await Al(Istek(HttpMethod.Get, "/api/ayar"))).Kod); await Task.Delay(2100); Assert.Equal("bagli", await Durum());
    }

    [Fact] public async Task CanliBaglanti_SessizKalincaKapanir()
    {
        var pi = await Pi(); pi.Ozel = async c => { c.Response.ContentType = "text/event-stream"; await c.Response.Body.FlushAsync(); await Task.Delay(-1, c.RequestAborted).ContinueWith(_ => { }); };
        await Iletici(sinir: new() { Canli = TimeSpan.FromSeconds(1) });
        using var r = await _i.SendAsync(Istek(HttpMethod.Get, "/api/canli"), HttpCompletionOption.ResponseHeadersRead);
        await Assert.ThrowsAnyAsync<IOException>(async () => { using var g = await r.Content.ReadAsStreamAsync(); await g.ReadAsync(new byte[10]).AsTask().WaitAsync(TimeSpan.FromSeconds(5)); });
    }

    [Fact] public async Task YanitVermeyenSunucu_SureDolar()
    {
        var pi = await Pi(); pi.Ozel = c => Task.Delay(-1, c.RequestAborted).ContinueWith(_ => { }); await Iletici(sinir: new() { Hareketsiz = TimeSpan.FromSeconds(1) });
        var (kod, j) = await Al(Istek(HttpMethod.Get, "/api/ayar")); Assert.Equal((502, "pi-yanit-yok"), (kod, (string)j["kod"]!));
    }

    [Theory] [InlineData("guvenilmeyen")] [InlineData("yanlis-ad")] [InlineData("suresi-gecmis")]
    public async Task KotuSertifika_Reddedilir(string tur)
    {
        var s = tur switch { "yanlis-ad" => SahtePi.Sertifika("baska.ornek.ts.net"), "suresi-gecmis" => SahtePi.Sertifika(gun: -1), _ => Iyi };
        var pi = await Pi(s); await Iletici(kok: s, guven: tur != "guvenilmeyen");
        var (kod, j) = await Al(Istek(HttpMethod.Get, "/api/ayar")); Assert.Equal((502, "sertifika"), (kod, (string)j["kod"]!)); Assert.Equal("sertifika", await Durum()); Assert.Empty(pi.Istekler);
    }

    [Fact] public async Task GelistirmeKoku_YalnizLocalhostIcin()
    {
        await Task.CompletedTask; using var b = new Baglanti(new PcAyar(_kok, Kapi, Adres.Coz("https://a.b.ts.net"), true, Path.Combine(_kok, "olmayan.pem"))); // dosya hiç okunmaz, yoksa hata verirdi
        Assert.NotNull(b.Istemci);
    }

    [Theory]
    [InlineData("GET", "Host", "baska.ornek:24950")] [InlineData("GET", "Host", "127.0.0.1:24950")] [InlineData("GET", "Origin", "http://localhost:3000")] [InlineData("GET", "Origin", "null")]
    [InlineData("GET", "Sec-Fetch-Site", "cross-site")] [InlineData("GET", "Sec-Fetch-Site", "same-site")] [InlineData("POST", "Origin", "https://localhost:24951")] [InlineData("POST", "Origin", null)] [InlineData("POST", "X-BrickLab", null)]
    public async Task YabanciIstek_Reddedilir(string yontem, string ad, string? deger)
    {
        var pi = await Pi(); await Iletici();
        foreach (var yol in new[] { "/api/ayar", "/pc/ayar" })
        {
            var m = Istek(new(yontem), yol); m.Headers.Remove(ad); if (deger is not null) m.Headers.TryAddWithoutValidation(ad, deger);
            Assert.Equal(403, (await Al(m)).Kod);
        }
        Assert.Empty(pi.Istekler); Assert.Equal(0, _ayarAcildi);
    }

    [Theory]
    [InlineData("/api/aile")] [InlineData("/API/aile")] [InlineData("/api/AILE")] [InlineData("/api/kurulum-brickstore")] [InlineData("/api/Kurulum-eklenti")] [InlineData("/api/brickstore-ac")] [InlineData("/api/brickstore-ac/x")]
    [InlineData("/api/../yapi")] [InlineData("/api/%2e%2e/yapi")] [InlineData("/api/x%2f..%2fy")] [InlineData("/api//aile")] [InlineData("/api/./aile")] [InlineData("/api/a\\b")] [InlineData("/api/")] [InlineData("/pc/baska")] [InlineData("/ayar.json")]
    [InlineData("//baska.ornek/api/x")] [InlineData("http://baska.ornek/api/x")] [InlineData("/api/x@baska.ornek")] [InlineData("/api/%61ile")]
    public async Task IzinsizYol_Gitmez(string yol)
    {
        var pi = await Pi(); await Iletici(); Assert.InRange(await Ham(yol), 400, 404); Assert.Empty(pi.Istekler);
    }
    // HttpClient adresi düzeltir; olduğu gibi gitmesi için elle yazılır
    static async Task<int> Ham(string yol)
    {
        using var t = new System.Net.Sockets.TcpClient(); await t.ConnectAsync(IPAddress.Loopback, Kapi); var s = t.GetStream();
        await s.WriteAsync(Encoding.ASCII.GetBytes($"GET {yol} HTTP/1.1\r\nHost: localhost:{Kapi}\r\nConnection: close\r\n\r\n")); return int.Parse((await new StreamReader(s).ReadLineAsync())!.Split(' ')[1]);
    }

    [Theory] [InlineData("/api/kurulum")] [InlineData("/resim/S/10497-1/0")] [InlineData("/gorsel/M/sw0001a/0")] [InlineData("/api/liste/3f2a-9")]
    public async Task IzinliYol_Gider(string yol) { var pi = await Pi(); await Iletici(); Assert.Equal(404, await Ham(yol)); Assert.Equal(yol, Assert.Single(pi.Istekler).Hedef); }

    [Fact] public async Task Yonlendirme_IzlenmezGecirilmez()
    {
        await Pi(); var baska = await Pi(kapi: 24952); await Iletici();
        using var r = await _i.SendAsync(Istek(HttpMethod.Get, "/api/git")); Assert.Equal(502, (int)r.StatusCode); Assert.Null(r.Headers.Location); Assert.Contains("sunucu-degil", await r.Content.ReadAsStringAsync()); Assert.Empty(baska.Istekler);
    }

    [Fact] public async Task DurumKodlari()
    {
        var pi = await Pi(); await Iletici();
        async Task Bak(string kod, RequestDelegate o) { pi.Ozel = o; using var b = new Baglanti(new PcAyar(_kok, Kapi, Adres.Coz("https://localhost:24951", true), true, Path.Combine(_kok, "kok.pem"))); Assert.Equal(kod, (await b.YoklaAsync()).Kod); }
        await Bak("surum", c => c.Response.WriteAsJsonAsync(new { app = "bricklab", surum = "99.0.0", enEskiPc = "98.0.0" })); await Bak("bagli", c => c.Response.WriteAsJsonAsync(new { app = "bricklab" }));
        await Bak("sunucu-eski", c => c.Response.WriteAsJsonAsync(new { app = "bricklab", surum = "0.9.0" })); await Bak("sunucu-degil", c => c.Response.WriteAsync("<html>")); await Bak("sunucu-degil", c => c.Response.WriteAsJsonAsync(new { app = "alacore" }));
        await Bak("izin-yok", c => { c.Response.StatusCode = 403; return Task.CompletedTask; }); await Bak("sunucu-kapali", c => { c.Response.StatusCode = 502; return Task.CompletedTask; }); await Bak("surum", c => { c.Response.StatusCode = 426; return Task.CompletedTask; });
        pi.Ozel = c => { c.Response.StatusCode = 502; return Task.CompletedTask; }; Assert.Equal("sunucu-kapali", (string)(await Al(Istek(HttpMethod.Get, "/api/ayar"))).J["kod"]!);
    }

    [Theory] [InlineData("tailscale-yok")] [InlineData("tailscale-kapali")] [InlineData("internet-yok")]
    public async Task BilgisayardakiNeden(string kod) { await Iletici(eksik: () => kod); Assert.Equal(kod, (string)(await Al(Istek(HttpMethod.Get, "/api/ayar"))).J["kod"]!); Assert.Equal(kod, await Durum()); }

    [Fact] public async Task AdresYoksa_ArayuzAcilir_AyarPenceresiIstenir()
    {
        await Iletici(hedef: null); Assert.Equal("adres-yok", await Durum()); Assert.Equal(502, (await Al(Istek(HttpMethod.Get, "/api/ayar"))).Kod);
        Assert.Equal(200, (await Al(Istek(HttpMethod.Post, "/pc/ayar"))).Kod); Assert.Equal(1, _ayarAcildi);
    }

    static string Kaynak([System.Runtime.CompilerServices.CallerFilePath] string b = "") => Path.GetFullPath(Path.Combine(Path.GetDirectoryName(b)!, "..", "..", "src", "Alachem.BrickLab.PC"));
    /// Arayüz dosyaları elle değiştirilmez: özetleri kaynaklar.sha256'dakiyle, sürümü programınkiyle aynıdır (satır sonu sayılmaz)
    [Fact] public void Arayuz_OzetleriTutar_SurumuAyni()
    {
        var k = Path.Combine(Kaynak(), "kaynaklar"); var l1 = System.Text.Encoding.Latin1;
        string Oz(string y) { var b = File.ReadAllBytes(y); if (Path.GetExtension(y) is not (".png" or ".ico")) b = l1.GetBytes(l1.GetString(b).Replace("\r\n", "\n")); return Convert.ToHexStringLower(System.Security.Cryptography.SHA256.HashData(b)) + "  " + Path.GetFileName(y); }
        Assert.Equal(File.ReadAllLines(Path.Combine(Kaynak(), "kaynaklar.sha256")), Directory.GetFiles(k, "*", SearchOption.AllDirectories).OrderBy(Path.GetFileName, StringComparer.Ordinal).Select(Oz));
        Assert.Equal(System.Diagnostics.FileVersionInfo.GetVersionInfo(typeof(Guncelleyici).Assembly.Location).ProductVersion, Regex.Match(File.ReadAllText(Path.Combine(k, "surumler.js")), @"\{surum:'([^']+)'").Groups[1].Value);
    }
    [Fact] public async Task Arayuz_KaynaklaAyni_GuvenlikBasligi()
    {
        await Iletici(hedef: null);
        foreach (var d in Directory.GetFiles(Path.Combine(Kaynak(), "kaynaklar"))) Assert.Equal(File.ReadAllBytes(d), await _i.GetByteArrayAsync("/" + Path.GetFileName(d)));
        using var r = await _i.GetAsync("/"); Assert.Equal("text/html", r.Content.Headers.ContentType!.MediaType);
        Assert.StartsWith("default-src 'none'; script-src 'self'; ", r.Headers.GetValues("Content-Security-Policy").Single());
    }
}
