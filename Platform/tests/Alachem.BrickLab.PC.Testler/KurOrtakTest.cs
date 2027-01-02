using System.ComponentModel;
using System.Diagnostics;
using System.IO.Pipes;
using System.Security.AccessControl;
using KurOrtak;

namespace BrickLab.PC.Testler;

/// <summary>Program Files adımı: yardımcı ile konuşma, yol kuralı, bağlantılar. Yükseltme yapılmaz; yardımcı aynı süreçte, geçici klasörde çalışır.</summary>
public sealed class KurOrtakTest : IDisposable
{
    readonly string _kok = Directory.CreateTempSubdirectory("kur-ortak-").FullName; readonly Uygulama _u = new("Deneme", "deneme.exe", "LISANS"); string P => Path.Combine(_kok, "Deneme");
    public void Dispose() => Dosyalar.Sil(_kok);

    internal static void Baglanti(string yer, string hedef)
    {
        using var p = Process.Start(new ProcessStartInfo("cmd.exe") { ArgumentList = { "/d", "/c", "mklink", "/J", yer, hedef }, UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true })!; p.WaitForExit(); Assert.Equal(0, p.ExitCode);
    }
    ProgramKlasoru Klasor(string icerik = "yeni") => new(_u, P, k => File.WriteAllText(Path.Combine(k, "deneme.exe"), icerik), false);
    /// Yükseltilmiş süreç yerine aynı süreçte bir iş parçacığı
    Vekil V(out Task bitti) { Task? t = null; var v = Vekil.Baslat(_u, P, b => { Assert.Equal("runas", b.Verb); var a = b.Arguments.Split(' '); Assert.Equal(Yardimci.Anahtar, a[0]); t = Task.Run(() => Yardimci.Dinle(a[1], _u, Klasor())); return null; }); bitti = t!; return v; }
    string Kurulu => File.ReadAllText(Path.Combine(P, "deneme.exe"));

    [Fact] public async Task Yardimci_Kurar_Onaylar_Kaldirir()
    {
        using (var v = V(out var t)) { v.Hazirla(); Assert.False(Directory.Exists(P)); v.Degistir(); Assert.Equal("yeni", Kurulu); v.Onayla(); v.Dispose(); await t; } Assert.Equal("yeni", Kurulu); Assert.Single(Directory.GetFileSystemEntries(_kok));
        using (var v = V(out var t)) { v.Kaldir(); v.Dispose(); await t; } Assert.Empty(Directory.GetFileSystemEntries(_kok));
    }

    [Fact] public async Task Kurulum_OnaylanmadanKesilirse_YardimciGeriAlir()
    {
        Directory.CreateDirectory(P); File.WriteAllText(Path.Combine(P, "deneme.exe"), "eski");
        var v = V(out var t); v.Hazirla(); v.Degistir(); Assert.Equal("yeni", Kurulu); v.Dispose(); await t; Assert.Equal("eski", Kurulu); Assert.Single(Directory.GetFileSystemEntries(_kok));
    }

    [Fact] public async Task Yardimci_SirasizVeBilinmeyenIstegiYapmaz()
    {
        using (var v = V(out var t)) { Assert.Contains("hazırlanmadı", Assert.Throws<AdimHatasi>(v.Degistir).Message); Assert.Throws<AdimHatasi>(v.Onayla); v.Dispose(); await t; }
        var ad = Guid.NewGuid().ToString("N"); using var b = new NamedPipeServerStream(ad, PipeDirection.InOut, 1, PipeTransmissionMode.Byte, PipeOptions.Asynchronous); var is_ = Task.Run(() => Yardimci.Dinle(ad, _u, Klasor()));
        await b.WaitForConnectionAsync(); await b.WriteAsync("kaldir C:\\Windows\n"u8.ToArray()); await is_; Assert.Empty(Directory.GetFileSystemEntries(_kok));
        // Yükseltilmemiş ya da fazla girdili çağrı hiçbir şey yapmaz
        foreach (var a in new[] { new[] { "--yonetici" }, ["--yonetici", "ad"], ["--yonetici", ad, @"C:\Windows"] }) Assert.Equal(5, Yardimci.Calis(a, _u, _ => throw new InvalidOperationException()));
    }

    [Theory] [InlineData(1223, "Yönetici izni verilmedi. Hiçbir şey değişmedi.")] [InlineData(5, "Hiçbir şey değişmedi.")]
    public void UacReddi_HicbirSeyDegismez(int kod, string ileti) { Assert.Contains(ileti, Assert.Throws<AdimHatasi>(() => Vekil.Baslat(_u, P, _ => throw new Win32Exception(kod))).Message); Assert.Empty(Directory.GetFileSystemEntries(_kok)); using var f = Goruntu.Ac(); Assert.True(f.Length > 0); }

    [Theory] [InlineData("")] [InlineData(".yeni")] [InlineData(".eski")]
    public void BaglantiOlanKlasor_Kullanilmaz(string ek)
    {
        var baska = Path.Combine(_kok, "baska"); Directory.CreateDirectory(baska); File.WriteAllText(Path.Combine(baska, "deneme.exe"), "benim"); Baglanti(P + ek, baska);
        Assert.Contains("bağlantı", Assert.Throws<AdimHatasi>(() => Klasor().Hazirla()).Message); Assert.Contains("bağlantı", Assert.Throws<AdimHatasi>(() => Klasor().Kaldir()).Message); Assert.Equal("benim", File.ReadAllText(Path.Combine(baska, "deneme.exe")));
    }

    [Fact] public void BaskasininKlasoru_Degismez() { Directory.CreateDirectory(P); File.WriteAllText(Path.Combine(P, "benim.txt"), "x"); Assert.Throws<AdimHatasi>(() => Klasor().Hazirla()); Assert.Throws<AdimHatasi>(() => Klasor().Kaldir()); Assert.True(File.Exists(Path.Combine(P, "benim.txt"))); }

    [Fact] public void ProgramFiles_YalnizKendiKlasoru()
    {
        var pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles); Assert.Equal(Path.Combine(pf, "Deneme"), _u.ProgramFiles); Assert.Equal(_u.ProgramFiles, _u.KlasorSec(pf)); Assert.Equal(_u.ProgramFiles, _u.KlasorSec(_u.ProgramFiles + "\\"));
        foreach (var k in new[] { Path.Combine(pf, "Baska", "Deneme"), pf, _u.ProgramFiles + "2", Path.Combine(_u.ProgramFiles, "..", "Baska") }) Assert.False(_u.ProgramFilesta(k));
    }

    /// Kullanıcılar yalnız okur ve çalıştırır; devralma kapalı, sahibi yöneticiler
    [Fact] public void KurulanKlasor_KullaniciyaYazilamaz() => Assert.Equal("O:BAD:P(A;OICI;FA;;;SY)(A;OICI;FA;;;BA)(A;OICI;0x1200a9;;;BU)", ProgramKlasoru.Koruma().GetSecurityDescriptorSddlForm(AccessControlSections.Owner | AccessControlSections.Access));

    [Fact] public void VeriSil_YalnizKendiKlasoru()
    {
        // TabletDeck düzeni: Alachem\Deck silinir; Alachem\PostgreSQL ve öbür kardeşler durur
        foreach (var k in new[] { "Deck", "PostgreSQL", "Deck2" }) { Directory.CreateDirectory(Path.Combine(_kok, "Alachem", k)); File.WriteAllText(Path.Combine(_kok, "Alachem", k, "x"), "x"); }
        Baglanti(Path.Combine(_kok, "Alachem", "Deck", "bag"), Path.Combine(_kok, "Alachem", "PostgreSQL")); var uzun = @"\\?\" + Path.Combine(_kok, "Alachem", "Deck", new string('a', 200), new string('b', 200)); Directory.CreateDirectory(uzun); File.WriteAllText(Path.Combine(uzun, "y"), "y"); File.SetAttributes(Path.Combine(uzun, "y"), FileAttributes.ReadOnly);
        Dosyalar.VeriSil(_kok, Path.Combine(_kok, "Alachem", "Deck"), _ => true); Assert.Equal(["Deck2", "PostgreSQL"], Directory.GetDirectories(Path.Combine(_kok, "Alachem")).Select(Path.GetFileName).Order()); Assert.True(File.Exists(Path.Combine(_kok, "Alachem", "PostgreSQL", "x")));
        foreach (var k in new[] { _kok, Path.Combine(_kok, "Alachem", "..", ".."), _kok + "2" }) Assert.Throws<AdimHatasi>(() => Dosyalar.VeriSil(_kok, k, _ => true));
        // Aradaki klasör bağlantı
        Baglanti(Path.Combine(_kok, "Bag"), Path.Combine(_kok, "Alachem")); Assert.Throws<AdimHatasi>(() => Dosyalar.VeriSil(_kok, Path.Combine(_kok, "Bag", "PostgreSQL"), _ => true)); Assert.True(File.Exists(Path.Combine(_kok, "Alachem", "PostgreSQL", "x")));
    }

    [Fact] public void KaldirPenceresi_KutularKapali_SonucNeKaldiginiYazar()
    {
        string a = Path.Combine(_kok, "a"), b = Path.Combine(_kok, "b"); foreach (var k in new[] { a, b }) { Directory.CreateDirectory(k); File.WriteAllText(Path.Combine(k, "x"), "x"); }
        Kutu veri = Kutu.Veri("ayarın", "Listelerin hesabında durur.", a, Path.Combine(a, "yok")), motor = Kutu.Model(b), yok = Kutu.Model(Path.Combine(_kok, "yok")); using var p = new KaldirPenceresi("Deneme", System.Drawing.SystemIcons.Application, [veri, motor, yok], () => "");
        static IEnumerable<System.Windows.Forms.Control> Hepsi(System.Windows.Forms.Control c) => c.Controls.Cast<System.Windows.Forms.Control>().SelectMany(Hepsi).Prepend(c); string Yazi() => string.Join("\n", Hepsi(p).Select(c => c.Text));
        var kutular = Hepsi(p).OfType<System.Windows.Forms.CheckBox>().ToList(); Assert.Equal(2, kutular.Count); Assert.All(kutular, c => Assert.False(c.Checked)); Assert.Same(p.CancelButton, p.AcceptButton); foreach (var x in new[] { "verilerimi de sil (", "motorunu da sil (", "Listelerin hesabında durur.", "Sunucudaki" }) Assert.Contains(x, Yazi()); Assert.DoesNotContain(_kok, Yazi());
        kutular[0].Checked = true; Assert.True(veri.Secili); Assert.False(motor.Secili); Dosyalar.Sil(a); p.Sonuc(null, "Ek not.");
        Assert.True(p.Bitti); Assert.Contains("Silindi: Program, Bu bilgisayardaki verilerim.", Yazi()); Assert.Contains("Duruyor: İndirilen çeviri motoru.", Yazi()); Assert.DoesNotContain(_kok, Yazi());
        Assert.Contains("Ek not.", Yazi()); p.Sonuc("Yönetici izni verilmedi.", ""); Assert.False(p.Bitti); Assert.Contains("Kaldırılamadı", Yazi());
    }

    // ---- Programla gelmeyen büyük dosyalar (Alachemin'in motoru)
    static readonly byte[] Buyuk = [.. Enumerable.Range(0, 3_000_000).Select(i => (byte)(i * 31 >> 3))];
    void MotorAc() { _u.Kalan = "motor"; _u.Parcalar = [new("a", "alt/x.bin", Buyuk.Length, Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(Buyuk))), new("b", "y.bin", 3, new string('0', 64))]; }
    string Parca => Path.Combine(P, "motor", "a", "alt", "x.bin");

    [Fact] public async Task Parca_YalnizOzetiTutanGirer_GuncellemedeVeKaldirmadaDurur()
    {
        MotorAc(); var v = V(out var t); Assert.Throws<AdimHatasi>(() => v.ParcaKoy(0, new MemoryStream(Buyuk))); // program yokken; boru sırası bozulmaz
        v.Hazirla(); v.Degistir(); v.Onayla();
        Assert.Contains("doğrulanamadı", Assert.Throws<AdimHatasi>(() => v.ParcaKoy(1, new MemoryStream([1, 2, 3]))).Message); Assert.Contains("boyu", Assert.Throws<AdimHatasi>(() => v.ParcaKoy(0, new MemoryStream([1]))).Message);
        var bozuk = (byte[])Buyuk.Clone(); bozuk[^1]++; Assert.Throws<AdimHatasi>(() => v.ParcaKoy(0, new MemoryStream(bozuk))); Assert.False(Directory.Exists(Path.Combine(P, "motor")));
        v.ParcaKoy(0, new MemoryStream(Buyuk)); Assert.Equal(Buyuk, File.ReadAllBytes(Parca)); Assert.Single(Directory.GetFiles(Path.GetDirectoryName(Parca)!));
        var ilk = File.GetCreationTimeUtc(Parca); v.Hazirla(); v.Degistir(); Assert.True(File.Exists(Parca)); v.GeriAl(); Assert.True(File.Exists(Parca)); v.Hazirla(); v.Degistir(); v.Onayla(); Assert.Equal(ilk, File.GetCreationTimeUtc(Parca)); // kopyalanmaz, taşınır
        v.Kaldir(); Assert.Equal(["motor"], Directory.GetFileSystemEntries(P).Select(Path.GetFileName)); v.Hazirla(); v.Degistir(); v.GeriAl(); Assert.True(File.Exists(Parca)); // yalnız motor kalan klasöre yeniden kurulur
        Assert.Throws<AdimHatasi>(() => v.ParcaSil("..")); v.ParcaSil("a"); Assert.False(Directory.Exists(P)); v.Dispose(); await t; Assert.Empty(Directory.GetFileSystemEntries(_kok));
    }

    [Theory] [InlineData(true)] [InlineData(false)]
    public void YaridaKesilenKurulumda_MotorKaybolmaz(bool gecmis)
    {
        MotorAc(); void Yaz(string k, string ic) { Directory.CreateDirectory(k); File.WriteAllText(Path.Combine(k, "deneme.exe"), ic); }
        Yaz(P + ".eski", "eski"); Yaz(P, "yarim"); File.WriteAllText(P + ".yarim", ""); var m = Path.Combine(gecmis ? P : P + ".eski", "motor", "a"); Directory.CreateDirectory(m); File.WriteAllText(Path.Combine(m, "z"), "z");
        using (var k = Klasor()) { k.Hazirla(); Assert.Equal("eski", Kurulu); } Assert.True(File.Exists(Path.Combine(P, "motor", "a", "z")));
    }

    /// Kapanan programdan açılan süreç onun çalışma klasörünü devralmışsa klasör taşınamaz: kurma ve kaldırma durur, eskisi bozulmaz. Programlar açılışta klasörden çıktığı için yenilerinde olmaz
    [Fact] public void CalismaKlasoruTutulursa_EskiSurumBozulmaz_CikilinceSurer()
    {
        Directory.CreateDirectory(P); File.WriteAllText(Path.Combine(P, "deneme.exe"), "eski");
        static Process Cocuk(string klasor, string arg) { var c = Process.Start(new ProcessStartInfo("cmd.exe", arg) { WorkingDirectory = klasor, UseShellExecute = false, CreateNoWindow = true, RedirectStandardInput = true, RedirectStandardOutput = true })!; c.StandardInput.WriteLine("echo hazir"); while (c.StandardOutput.ReadLine() is { } s && !s.EndsWith("hazir") ) { } return c; }
        using (var c = Cocuk(P, "/d /q /k"))
        {
            using (var k = Klasor()) { k.Hazirla(); Assert.Contains("yeniden başlat", Assert.Throws<AdimHatasi>(k.Degistir).Message); }
            Assert.Equal("eski", Kurulu); Assert.Single(Directory.GetFileSystemEntries(_kok)); Assert.Contains("Program silinmedi", Assert.Throws<AdimHatasi>(Klasor().Kaldir).Message); Assert.Equal("eski", Kurulu); Assert.Single(Directory.GetFileSystemEntries(_kok));
            c.Kill(); c.WaitForExit();
        }
        // Klasörden çıkmış programın çocuğu tutmaz
        using (var c = Cocuk(P, $"/d /q /c \"cd /d {Environment.SystemDirectory} & cmd.exe /d /q /k\"")) { using (var k = Klasor()) { k.Hazirla(); k.Degistir(); k.Onayla(); } Assert.Equal("yeni", Kurulu); Klasor().Kaldir(); Assert.False(c.HasExited); c.Kill(true); c.WaitForExit(); }
        Assert.Empty(Directory.GetFileSystemEntries(_kok));
    }

    [Fact] public async Task KaldirEki_YardimcidaYapilir_HatasiDoner()
    {
        var n = 0; _u.KaldirEki = () => { if (++n == 2) throw new AdimHatasi("olmadı"); }; var v = V(out var t); v.KaldirEki(); Assert.Equal("olmadı", Assert.Throws<AdimHatasi>(v.KaldirEki).Message); v.Dispose(); await t; Assert.Equal(2, n);
    }

    [Fact] public void Motor_BaglantiysaKullanilmaz()
    {
        MotorAc(); var baska = Path.Combine(_kok, "baska"); Directory.CreateDirectory(baska); File.WriteAllText(Path.Combine(baska, "z"), "z"); using (var k = Klasor()) { k.Hazirla(); k.Degistir(); k.Onayla(); } Baglanti(Path.Combine(P, "motor"), baska);
        Assert.Contains("bağlantı", Assert.Throws<AdimHatasi>(() => Klasor().ParcaKoy(0, new MemoryStream(Buyuk))).Message); Assert.Throws<AdimHatasi>(() => Klasor().ParcaSil(null)); Assert.Equal(["z"], Directory.GetFileSystemEntries(baska).Select(Path.GetFileName));
    }
}
