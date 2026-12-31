using System.Diagnostics;
using System.Net;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Http;

namespace BrickLab.PC.Testler;

/// <summary>Uygulamanın kendini güncellemesi: sahte sunucu, geçici imza anahtarı, setup yerine zararsız bir süreç.</summary>
public sealed class GuncelleTest : IAsyncLifetime
{
    const int Kapi = 24850, PiKapi = 24851; const string Koken = "http://localhost:24850", Yeni = "9.0.0-beta.2";
    static readonly X509Certificate2 Sertifika = SahtePi.Sertifika();
    readonly string _kok = Path.Combine(Path.GetTempPath(), "bricklab-pc-gun-" + Guid.NewGuid().ToString("N"));
    readonly ECDsa _ozel = ECDsa.Create(ECCurve.NamedCurves.nistP256); SahtePi _pi = null!; Baglanti _bag = null!;
    readonly byte[] _setup = RandomNumberGenerator.GetBytes(3_000_000); JsonObject? _paket; readonly List<string> _araliklar = []; int _kes; byte[]? _verilen;
    readonly List<string> _baslayan = []; int _cikis = 1;

    string Acik => Convert.ToBase64String(_ozel.ExportSubjectPublicKeyInfo());
    PcAyar Ayar => new(_kok, Kapi, Adres.Coz("https://localhost:24851", true), true, Path.Combine(_kok, "kok.pem"));
    string Klasor => Path.Combine(_kok, "guncelleme");

    public async Task InitializeAsync()
    {
        Directory.CreateDirectory(_kok); File.WriteAllText(Path.Combine(_kok, "kok.pem"), Sertifika.ExportCertificatePem()); _pi = await SahtePi.Ac(PiKapi, Sertifika); _bag = new(Ayar); _pi.Ozel = Sun;
    }
    public async Task DisposeAsync() { _bag.Dispose(); await _pi.DisposeAsync(); _ozel.Dispose(); Directory.Delete(_kok, true); }

    async Task Sun(HttpContext c)
    {
        if (_paket is null) { c.Response.StatusCode = 404; return; }
        if (c.Request.Path == "/latest/download/pc.json") { await c.Response.WriteAsync(_paket.ToJsonString()); return; }
        if (c.Request.Path != $"/download/v{(string)_paket["surum"]!}/{(string)_paket["dosya"]!}") { c.Response.StatusCode = 404; return; }
        var b = _verilen ?? _setup; var r = c.Request.Headers.Range.ToString(); _araliklar.Add(r); var bas = r == "" ? 0 : int.Parse(r["bytes=".Length..^1]);
        if (bas > 0) { Assert.Equal("", c.Request.Headers.IfRange.ToString()); c.Response.StatusCode = 206; c.Response.Headers.ContentRange = $"bytes {bas}-{b.Length - 1}/{b.Length}"; }
        c.Response.ContentLength = b.Length - bas;
        if (_kes > 0) { _kes--; await c.Response.Body.WriteAsync(b.AsMemory(bas, 700_000)); await c.Response.Body.FlushAsync(); await Task.Delay(100); c.Abort(); return; }
        await c.Response.Body.WriteAsync(b.AsMemory(bas));
    }

    JsonObject Paket(string surum = Yeni, ECDsa? anahtar = null, string? dosya = null, params string[] notlar)
    {
        dosya ??= $"BrickLab-Kur-{surum}.exe"; var oz = Convert.ToHexStringLower(SHA256.HashData(_setup)); if (notlar.Length == 0) notlar = ["Şerit \"ğüş\" <b> & 'x'", "İki 🙂"];
        return new() { ["surum"] = surum, ["dosya"] = dosya, ["boy"] = _setup.Length, ["sha256"] = oz, ["tarih"] = "2026-12-24", ["notlar"] = new JsonArray(notlar.Select(x => (JsonNode)x).ToArray()), ["imza"] = Convert.ToBase64String(PaketImza.Imzala(anahtar ?? _ozel, PaketImza.Metin(surum, dosya, _setup.Length, oz, "2026-12-24", notlar))) };
    }
    Guncelleyici Yap(string? acik = null, string bu = "9.0.0-beta.1", TimeSpan? aralik = null) => new(Ayar, _bag, new Gunluk(_kok), acik ?? Acik)
    {
        Bu = bu, Kaynak = new("https://localhost:24851/"), Ag = new(new SocketsHttpHandler { SslOptions = { RemoteCertificateValidationCallback = (_, x, _, _) => x!.GetCertHashString() == Sertifika.GetCertHashString() } }), Bekle = TimeSpan.FromMilliseconds(20), Aralik = aralik ?? TimeSpan.FromHours(1),
        Baslatici = y => { Assert.Equal(_setup, File.ReadAllBytes(y)); Assert.Throws<IOException>(() => File.WriteAllText(y, "değişti")); _baslayan.Add(Path.GetFileName(y)); return Process.Start(new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, "cmd.exe"), "/d /c exit " + _cikis) { CreateNoWindow = true, UseShellExecute = false }); }
    };
    static string Hal(Guncelleyici g) => (string?)g.Durum()["durum"] ?? "yok";

    /// <summary>Sabit imza örneği: aynısı öbür depodadır. Biçim bir yanda değişirse burada görünür.</summary>
    [Fact]
    public void Sabit_imza_ornegi_dogrulanir()
    {
        using var k = PaketImza.Oku("MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE5X2lg8JRWB61meG/zg5U3HoK8riciL1h/VNnZGR1SQGpvH4kFCx2gPhzVkFxPZkYilBU5LQOxzolNkJavqebRg==")!;
        var imza = Convert.FromBase64String("MEUCIQDXz5Z6V8losNguMnLDCVMddcLkJJInIv+rJPk1I6B/6gIgWZywJJE1Bkwr5y+oN2PbM4o3EFjAaPcPKX3cXdgzXr0=");
        var metin = PaketImza.Metin("4.0.0", "BrickLab-Kur-4.0.0.exe", 12, "ab", "2026-12-24", ["ğ <b> \"x\"", "iki"]);
        Assert.True(PaketImza.Dogru(k, metin, imza)); Assert.False(PaketImza.Dogru(k, metin + " ", imza)); imza[^1] ^= 1; Assert.False(PaketImza.Dogru(k, metin, imza));
    }

    [Fact] public void ImzaMetni_Sozlesmedeki()
        => Assert.Equal("BrickLab-PC-1\n4.0.0\nBrickLab-Kur-4.0.0.exe\n12\nab\n2026-12-24\n[\"ğ <b> \\\"x\\\"\",\"iki\"]", PaketImza.Metin("4.0.0", "BrickLab-Kur-4.0.0.exe", 12, "ab", "2026-12-24", ["ğ <b> \"x\"", "iki"]));

    /// Aynı anahtarla bile başka programın başlığıyla imzalanan paket geçmez
    [Theory] [InlineData("MissingBrick-PC-1")] [InlineData("TabletDeck-PC-1")] [InlineData("Alachemin-PC-1")] [InlineData("BrickLab-Pi-1")]
    public void BaskaPrograminPaketi_Gecmez(string baslik)
    {
        var p = Paket();
        var metin = PaketImza.Metin(Yeni, (string)p["dosya"]!, _setup.Length, (string)p["sha256"]!, "2026-12-24", p["notlar"]!.AsArray().Select(x => (string)x!).ToArray());
        Assert.StartsWith("BrickLab-PC-1\n", metin);
        p["imza"] = Convert.ToBase64String(PaketImza.Imzala(_ozel, baslik + metin["BrickLab-PC-1".Length..]));
        Assert.Null(PcPaket.Oku(Encoding.UTF8.GetBytes(p.ToJsonString()), _ozel));
    }

    [Fact] public void Imza_HerAlaniKorur()
    {
        PcPaket? Oku(JsonObject j, ECDsa? k = null) => PcPaket.Oku(Encoding.UTF8.GetBytes(j.ToJsonString()), k ?? _ozel);
        Assert.NotNull(Oku(Paket()));
        foreach (var (ad, d) in new (string, JsonNode)[] { ("surum", "9.0.0-beta.3"), ("dosya", "BrickLab-Kur-9.0.0-beta.3.exe"), ("boy", 5), ("sha256", new string('a', 64)), ("tarih", "2026-12-25"), ("notlar", new JsonArray("başka")), ("imza", "AAAA"), ("imza", "bozuk!") }) { var p = Paket(); p[ad] = d; Assert.Null(Oku(p)); }
        foreach (var ad in new[] { "surum", "dosya", "boy", "sha256", "tarih", "notlar", "imza" }) { var p = Paket(); p.Remove(ad); Assert.Null(Oku(p)); }
        using var baska = ECDsa.Create(ECCurve.NamedCurves.nistP256); Assert.Null(Oku(Paket(anahtar: baska)));
        // İmzası doğru ama adı kurala uymuyor
        foreach (var ad in new[] { "..\\kotu.exe", "BrickLab-Kur-1.0.0.exe", "kotu.exe" }) Assert.Null(Oku(Paket(dosya: ad)));
        Assert.Null(PcPaket.Oku("[]"u8, _ozel)); Assert.Null(PcPaket.Oku("{"u8, _ozel));
    }

    [Fact] public void Anahtar_YalnizP256()
    {
        Assert.NotNull(PaketImza.Oku(Acik)); using var p384 = ECDsa.Create(ECCurve.NamedCurves.nistP384); Assert.Null(PaketImza.Oku(Convert.ToBase64String(p384.ExportSubjectPublicKeyInfo())));
        Assert.Null(PaketImza.Oku("")); Assert.Null(PaketImza.Oku("bozuk")); Assert.Null(PaketImza.Oku(Convert.ToBase64String([1, 2, 3])));
    }

    [Theory] [InlineData("9.0.0-beta.1", false)] [InlineData("9.0.0-alfa.9", false)] [InlineData("8.9.9", false)] [InlineData("9.0.0-beta.2", true)] [InlineData("9.0.0-beta.10", true)] [InlineData("9.0.0", true)]
    public async Task YalnizDahaYeniSurum(string surum, bool var_) { _paket = Paket(surum); await using var g = Yap(); await g.Bak(); Assert.Equal(var_, (bool)g.Durum()["var"]!); Assert.Equal(var_, g.Baslat()); await g.Is; Assert.Equal(var_ ? 1 : 0, _baslayan.Count); }

    [Fact] public async Task AnahtarYoksa_Sorulmaz() { _paket = Paket(); await using var g = Yap(""); g.Basla(); await Task.Delay(300); await g.Bak(); Assert.False((bool)g.Durum()["var"]!); Assert.Empty(_pi.Istekler); }

    [Fact] public async Task KesilenIndirme_KaldigiYerdenSurer()
    {
        _paket = Paket(); _kes = 3; await using var g = Yap(); await g.Bak(); Assert.True(g.Baslat()); Assert.True(g.Baslat()); await g.Is;
        Assert.Equal(["BrickLab-Kur-9.0.0-beta.2.exe"], _baslayan); Assert.Equal("", _araliklar[0]); Assert.Equal(4, _araliklar.Count); Assert.All(_araliklar.Skip(1), x => Assert.NotEqual("", x));
        // Setup bizi kapatmadan bitti: kurulmamıştır, dosya kalmaz
        Assert.Equal("hata", Hal(g)); Assert.False(Directory.Exists(Klasor)); Assert.Equal(100, (int)g.Durum()["yuzde"]!);
        await g.Bak(); Assert.Equal("hata", Hal(g)); // saatlik soru nedeni silmez
    }

    [Fact] public async Task UygulamaKapansaDaYarimDosyaSurer()
    {
        _paket = Paket(); var oz = (string)_paket["sha256"]!; Directory.CreateDirectory(Klasor); File.WriteAllBytes(Path.Combine(Klasor, $"BrickLab-Kur-{Yeni}.exe.{oz[..12]}.yarim"), _setup[..1_000_000]); File.WriteAllText(Path.Combine(Klasor, "BrickLab-Kur-8.0.0.exe"), "eski");
        await using var g = Yap(); g.Basla(); for (var i = 0; i < 100 && Hal(g) != "hazir"; i++) await Task.Delay(50); Assert.False(File.Exists(Path.Combine(Klasor, "BrickLab-Kur-8.0.0.exe")));
        g.Baslat(); await g.Is; Assert.Equal(["bytes=1000000-"], _araliklar); Assert.Single(_baslayan);
    }

    [Fact] public async Task YanlisOzet_Kurulmaz()
    {
        _paket = Paket(); _verilen = (byte[])_setup.Clone(); _verilen[5] ^= 1; await using var g = Yap(); await g.Bak(); g.Baslat(); await g.Is;
        Assert.Empty(_baslayan); Assert.Equal("hata", Hal(g)); Assert.Contains("bozuk", (string)g.Durum()["hata"]!); Assert.Empty(Directory.Exists(Klasor) ? Directory.GetFiles(Klasor) : []);
        _verilen = null; g.Baslat(); await g.Is; Assert.Single(_baslayan); // yeniden dene
    }

    [Fact] public async Task PaketKalkarsa_SeritDeKalkar() { _paket = Paket(); await using var g = Yap(); await g.Bak(); Assert.Equal("hazir", Hal(g)); _paket = null; await g.Bak(); Assert.Equal("yok", Hal(g)); _paket = Paket(); _paket["imza"] = "AAAA"; await g.Bak(); Assert.Equal("yok", Hal(g)); }

    [Fact] public async Task OlmayanKurulumunNedeni_YenidenAcilincaGorunur()
    {
        Guncelleyici.SonucYaz(_kok, Yeni, "Kurulamadı: disk dolu"); _paket = Paket(); await using var g = Yap(); g.Basla(); for (var i = 0; i < 100 && Hal(g) == "yok"; i++) await Task.Delay(50);
        Assert.Equal(("hata", "Kurulamadı: disk dolu"), (Hal(g), (string)g.Durum()["hata"]!)); Assert.False(File.Exists(Path.Combine(Klasor, "sonuc.json")));
        _cikis = 3; g.Baslat(); await g.Is; Assert.Contains("(3)", (string)g.Durum()["hata"]!);
    }

    [Fact] public async Task PencereUclari()
    {
        _paket = Paket(); await using var g = Yap(); await using var i = new Iletici(Ayar, _bag, new Gunluk(_kok), null, null, g); await i.AcAsync(); using var c = new HttpClient(new SocketsHttpHandler { UseProxy = false }) { BaseAddress = new(Koken) };
        async Task<(int, JsonNode?)> Iste(HttpMethod m, string yol, string? koken = Koken) { using var q = new HttpRequestMessage(m, yol); if (koken is not null) q.Headers.Add("Origin", koken); q.Headers.Add("X-BrickLab", "1"); using var r = await c.SendAsync(q); var s = await r.Content.ReadAsStringAsync(); return ((int)r.StatusCode, s.StartsWith('{') ? JsonNode.Parse(s) : null); }
        Assert.False((bool)(await Iste(HttpMethod.Get, "/pc/guncelleme")).Item2!["var"]!); Assert.Equal(409, (await Iste(HttpMethod.Post, "/pc/guncelleme/baslat")).Item1);
        await g.Bak(); var j = (await Iste(HttpMethod.Get, "/pc/guncelleme")).Item2!; Assert.Equal((true, Yeni, "2026-12-24", "hazir", 0), ((bool)j["var"]!, (string)j["surum"]!, (string)j["tarih"]!, (string)j["durum"]!, (int)j["yuzde"]!)); Assert.Equal("İki 🙂", (string)j["notlar"]![1]!);
        Assert.Equal(403, (await Iste(HttpMethod.Post, "/pc/guncelleme/baslat", null)).Item1); Assert.Equal(403, (await Iste(HttpMethod.Post, "/pc/guncelleme/baslat", "http://kotu.com")).Item1); Assert.Equal(405, (await Iste(HttpMethod.Get, "/pc/guncelleme/baslat")).Item1); Assert.Empty(_baslayan);
        Assert.Equal(200, (await Iste(HttpMethod.Post, "/pc/guncelleme/baslat")).Item1); await g.Is; Assert.Single(_baslayan);
    }

    [Fact] public async Task DuzHttp_YerelSunucuyaUlasir()
    {
        await _pi.DisposeAsync(); _pi = await SahtePi.Ac(PiKapi, null); var a = Ayar with { Hedef = new("http://localhost:24851"), Gelistirme = false }; using var b = new Baglanti(a); var s = Stopwatch.StartNew();
        Assert.Equal(BagDurum.Bagli, (await b.YoklaAsync()).Kod); Assert.True(s.ElapsedMilliseconds < 1500, "yavaş " + s.ElapsedMilliseconds);
        await using var i = new Iletici(a, b, new Gunluk(_kok)); await i.AcAsync(); using var c = new HttpClient(new SocketsHttpHandler { UseProxy = false }) { BaseAddress = new(Koken) }; Assert.Contains("bricklab", await c.GetStringAsync("/api/hesap/durum"));
    }
}
