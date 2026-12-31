using System.Diagnostics;
using System.Reflection;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace BrickLab.PC;

/// <summary>exe'nin içindeki simge, bütün boylarıyla.</summary>
static class Simge
{
    public static Icon Al() { using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("arayuz/ikon.ico")!; return new(s); }
}

/// <summary>Pencerede hangi adres açılır, hangisi varsayılan tarayıcıya gider.</summary>
static class Gezinme
{
    public static bool Ic(string? uri, string koken) => Uri.TryCreate(uri, UriKind.Absolute, out var u) && u.Scheme == "http" && u.GetLeftPart(UriPartial.Authority) == koken;
    /// <summary>Yalnız web sayfası; bu bilgisayardaki başka bir adres ve program açan bağlantılar geçmez.</summary>
    public static bool Dis(string? uri) => Uri.TryCreate(uri, UriKind.Absolute, out var u) && u.Scheme is "http" or "https" && !u.IsLoopback && u.UserInfo == "";
    public static bool Indir(string? uri, string koken) => Ic(uri, koken) || uri?.StartsWith("blob:" + koken + "/", StringComparison.Ordinal) == true;
}

/// <summary>Pencerenin son yeri ve zemin rengi: pencere.json.</summary>
sealed record PencereYeri(int X = 0, int Y = 0, int En = 0, int Boy = 0, bool Tam = false, int Zemin = 0, bool EdgeUyarisi = false)
{
    static string Yol(string kok) => Path.Combine(kok, "pencere.json");
    public static PencereYeri Oku(string kok) { try { return JsonSerializer.Deserialize<PencereYeri>(File.ReadAllBytes(Yol(kok))) ?? new(); } catch (Exception e) when (e is IOException or UnauthorizedAccessException or JsonException) { return new(); } }
    public void Yaz(string kok)
    {
        try { Directory.CreateDirectory(kok); var y = Yol(kok) + ".yeni"; File.WriteAllBytes(y, JsonSerializer.SerializeToUtf8Bytes(this)); File.Move(y, Yol(kok), true); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }
    /// <summary>Kayıtlı yer hâlâ bir ekranda tutulabiliyorsa o; değilse (ekran çıkarılmış, kayıt yok ya da bozuk) null.</summary>
    public Rectangle? Uygun(IEnumerable<Rectangle> ekranlar)
    {
        if (En < 300 || Boy < 300 || En > 20000 || Boy > 20000) return null;
        var baslik = new Rectangle(X, Y, En, 40);
        return ekranlar.Any(e => Rectangle.Intersect(e, baslik) is { Width: >= 120, Height: >= 20 }) ? new(X, Y, En, Boy) : null;
    }
}

/// <summary>
/// İçinde WebView2 olan pencere. Sayfa hazır olana dek üstünde simgeli bir örtü durur: boş beyaz ekran görünmez.
/// Yalnız http://localhost:kapı içinde gezinir; dış bağlantı varsayılan tarayıcıda açılır.
/// </summary>
abstract class WebPencere : Form
{
    protected readonly PcAyar Ayar; protected readonly Gunluk Gunluk;
    protected readonly WebView2 Web = new() { Dock = DockStyle.Fill };
    readonly Panel _ortu = new() { Dock = DockStyle.Fill }; bool _bitti, _kapaniyor;

    protected WebPencere(PcAyar ayar, Gunluk gunluk, Color zemin)
    {
        (Ayar, Gunluk) = (ayar, gunluk); Text = "BrickLab"; Icon = Simge.Al(); AutoScaleMode = AutoScaleMode.None; BackColor = _ortu.BackColor = Web.BackColor = zemin; Web.DefaultBackgroundColor = zemin;
        Yerli.KoyuBaslik(this);
        _ortu.Paint += (_, e) => { var b = Math.Min(96 * DeviceDpi / 96, Math.Min(_ortu.Width, _ortu.Height)); if (b <= 0) return; using var i = new Icon(Icon!, b, b); e.Graphics.DrawIcon(i, new Rectangle((_ortu.Width - b) / 2, (_ortu.Height - b) / 2, b, b)); };
        _ortu.Resize += (_, _) => _ortu.Invalidate();
        Controls.Add(_ortu); Controls.Add(Web); // ilk eklenen üsttedir
    }

    protected async Task Hazirla(CoreWebView2Environment ortam)
    {
        await Web.EnsureCoreWebView2Async(ortam); var c = Web.CoreWebView2; var s = c.Settings;
        s.AreDevToolsEnabled = s.AreDefaultContextMenusEnabled = s.AreBrowserAcceleratorKeysEnabled = s.IsStatusBarEnabled = s.AreHostObjectsAllowed = s.IsWebMessageEnabled = s.IsSwipeNavigationEnabled = s.IsGeneralAutofillEnabled = s.IsPasswordAutosaveEnabled = false;
        if (PcAyar.Deneme) c.Profile.DefaultDownloadFolderPath = Directory.CreateDirectory(Path.Combine(Ayar.Kok, "inen")).FullName; // denemede gerçek İndirilenler'e yazılmaz
        // about:blank yalnız telefon görünümünün ilk hâli ve kapanış
        c.NavigationStarting += (_, e) => { if (Gezinme.Ic(e.Uri, Ayar.Yerel) || e.Uri == "about:blank") return; e.Cancel = true; if (e.IsUserInitiated) DisariAc(e.Uri); };
        c.FrameNavigationStarting += (_, e) => { if (!Gezinme.Ic(e.Uri, Ayar.Yerel) && e.Uri != "about:blank") e.Cancel = true; };
        c.NewWindowRequested += YeniPencere;
        c.PermissionRequested += (_, e) =>
        {
            e.State = Gezinme.Ic(e.Uri, Ayar.Yerel) && e.PermissionKind is CoreWebView2PermissionKind.Camera or CoreWebView2PermissionKind.MultipleAutomaticDownloads ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny; e.Handled = true;
        };
        c.DownloadStarting += (_, e) => { if (!Gezinme.Indir(e.DownloadOperation.Uri, Ayar.Yerel)) e.Cancel = true; };
        c.WindowCloseRequested += (_, _) => Close();
        c.NavigationCompleted += (_, e) => { if (c.Source == "about:blank") return; if (!e.IsSuccess) Gunluk.Yaz("sayfa açılmadı " + e.WebErrorStatus); if (_ortu.Visible) { _ortu.Visible = false; Web.Focus(); Acildi(e.IsSuccess); } };
        c.ProcessFailed += (_, e) => { Gunluk.Yaz("pencere süreci durdu " + e.ProcessFailedKind); if (!_kapaniyor && !_bitti) Coktu(e.ProcessFailedKind); };
    }

    protected virtual void Acildi(bool oldu) { }
    protected virtual void Coktu(CoreWebView2ProcessFailedKind tur) { if (tur is CoreWebView2ProcessFailedKind.RenderProcessExited) Web.CoreWebView2.Reload(); else if (tur is CoreWebView2ProcessFailedKind.BrowserProcessExited) Close(); }
    protected virtual void YeniPencere(object? s, CoreWebView2NewWindowRequestedEventArgs e) { e.Handled = true; if (e.IsUserInitiated) DisariAc(e.Uri); }

    protected void DisariAc(string uri)
    {
        if (!Gezinme.Dis(uri)) return;
        if (PcAyar.Deneme) { Gunluk.Yaz("dış bağlantı " + new Uri(uri).Host); return; } // denemede kullanıcının tarayıcısı açılmaz
        try { Process.Start(new ProcessStartInfo(new Uri(uri).AbsoluteUri) { UseShellExecute = true })?.Dispose(); }
        catch (Exception e) when (e is System.ComponentModel.Win32Exception or InvalidOperationException) { Gunluk.Yaz("tarayıcı açılmadı"); }
    }

    /// <summary>Pencere hemen gizlenir; yazılmakta olan hücre bitsin, sayfa kapandığını öğrensin diye WebView2 kısa süre daha yaşar.</summary>
    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        base.OnFormClosing(e); if (e.Cancel || _bitti) return;
        if (e.CloseReason is CloseReason.WindowsShutDown or CloseReason.TaskManagerClosing || Web.CoreWebView2 is null) { YeriSakla(null); _bitti = true; return; }
        e.Cancel = true; if (!_kapaniyor) { _kapaniyor = true; _ = Kapan(); }
    }
    async Task Kapan()
    {
        try
        {
            var c = Web.CoreWebView2; YeriSakla(null); Hide();
            var zemin = await c.ExecuteScriptAsync("document.activeElement?.blur();getComputedStyle(document.body).backgroundColor").WaitAsync(TimeSpan.FromSeconds(1)); YeriSakla(zemin);
            await Kapanirken(c).WaitAsync(TimeSpan.FromSeconds(1));
            var bos = new TaskCompletionSource(); c.NavigationCompleted += (_, _) => bos.TrySetResult(); c.Navigate("about:blank"); await bos.Task.WaitAsync(TimeSpan.FromSeconds(2));
        }
        catch (Exception e) when (e is TimeoutException or InvalidOperationException or System.Runtime.InteropServices.COMException) { Gunluk.Yaz("pencere yanıtsız kapandı"); }
        finally { _bitti = true; Close(); }
    }
    protected virtual Task Kapanirken(CoreWebView2 c) => Task.CompletedTask;
    /// <param name="zemin">Sayfanın zemin rengi (betik yanıtı); bilinmiyorsa null.</param>
    protected virtual void YeriSakla(string? zemin) { }
}

/// <summary>"Telefon görünümü" düğmesinin açtığı dar pencere (window.open, uygulama.js).</summary>
sealed class TelefonPenceresi : WebPencere
{
    public const string Ad = "bricklab-telefon";
    public TelefonPenceresi(PcAyar ayar, Gunluk gunluk, Color zemin, Form ana) : base(ayar, gunluk, zemin)
    {
        StartPosition = FormStartPosition.Manual; var e = Screen.FromControl(ana).WorkingArea; var o = ana.DeviceDpi / 96.0;
        ClientSize = new((int)(390 * o), Math.Min((int)(844 * o), e.Height - (int)(60 * o))); Location = new(e.Left + (e.Width - Width) / 2, e.Top + (e.Height - Height) / 2);
    }
    public async Task Bagla(CoreWebView2Environment ortam, CoreWebView2NewWindowRequestedEventArgs e) { Show(); await Hazirla(ortam); e.NewWindow = Web.CoreWebView2; }
}

/// <summary>Uygulamanın ana penceresi.</summary>
sealed partial class AnaPencere : WebPencere
{
    public enum Bitis { Kapandi, AdresDegisti, YenidenAc, PencereYok }
    public Bitis Sonuc { get; private set; }

    readonly Action _acildi; readonly List<RegisteredWaitHandle> _bekleyen = []; readonly WaitHandle[] _olaylar; readonly Action[] _isler;
    PencereYeri _yer; CoreWebView2Environment? _ortam; TelefonPenceresi? _telefon; Ekran? _ekran;
    [GeneratedRegex(@"rgb\((\d+), (\d+), (\d+)\)")] private static partial Regex RenkDeseni();

    static Color IlkZemin(PencereYeri y)
    {
        if (y.Zemin != 0) return Color.FromArgb(unchecked((int)0xff000000) | y.Zemin);
        var acik = Microsoft.Win32.Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize", "AppsUseLightTheme", 1) is not 0;
        return acik ? Color.FromArgb(0xf5, 0xf6, 0xf8) : Color.FromArgb(0x0c, 0x11, 0x1d); // stil.css --zemin
    }

    /// <param name="acildi">Sayfa ilk kez sorunsuz açıldı.</param>
    public AnaPencere(PcAyar ayar, Gunluk gunluk, WaitHandle goster, WaitHandle adres, WaitHandle kapat, Action acildi) : this(ayar, gunluk, PencereYeri.Oku(ayar.Kok), goster, adres, kapat, acildi) { }
    AnaPencere(PcAyar ayar, Gunluk gunluk, PencereYeri yer, WaitHandle goster, WaitHandle adres, WaitHandle kapat, Action acildi) : base(ayar, gunluk, IlkZemin(yer))
    {
        _yer = yer; _acildi = acildi; _olaylar = [goster, adres, kapat]; _isler = [OneGetir, AdresSor, SetupKapat];
        var o = DeviceDpi / 96.0; var alan = Screen.PrimaryScreen!.WorkingArea; MinimumSize = new((int)(360 * o), (int)(480 * o)); StartPosition = FormStartPosition.Manual;
        if (yer.Uygun(Screen.AllScreens.Select(x => x.WorkingArea)) is { } r) Bounds = r;
        else { Size = new(Math.Min((int)(1280 * o), alan.Width), Math.Min((int)(860 * o), alan.Height)); Location = new(alan.Left + (alan.Width - Width) / 2, alan.Top + (alan.Height - Height) / 2); }
        if (yer.Tam) WindowState = FormWindowState.Maximized;
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e); Activate();
        // Başka süreçten gelen istekler: ikinci açılış, adres değiştir, setup'ın kapanma isteği
        for (var i = 0; i < _olaylar.Length; i++)
        {
            var is_ = _isler[i]; var bir = i == 2;
            _bekleyen.Add(ThreadPool.RegisterWaitForSingleObject(_olaylar[i], (_, _) => { try { BeginInvoke(is_); } catch (InvalidOperationException) { } }, null, -1, bir));
        }
        for (var deneme = 0; ; deneme++)
            try { _ortam = await CoreWebView2Environment.CreateAsync(null, Ayar.WebProfil, new() { Language = "tr-TR", AreBrowserExtensionsEnabled = false }); await Hazirla(_ortam); Web.CoreWebView2.Navigate(Ayar.Yerel + "/"); return; }
            // Az önce kapanan sürümün tarayıcı süreci klasörü birkaç saniye daha tutabilir
            catch (Exception x) when (deneme < 10 && x is System.Runtime.InteropServices.COMException && !IsDisposed) { Gunluk.Yaz("pencere bekliyor 0x" + x.HResult.ToString("x8")); await Task.Delay(500); }
            catch (Exception x) when (x is not ObjectDisposedException) { if (IsDisposed) return; Gunluk.Yaz("pencere açılmadı " + x.GetType().Name + " " + x.Message); Sonuc = Bitis.PencereYok; Close(); return; }
    }
    protected override void OnFormClosed(FormClosedEventArgs e) { foreach (var b in _bekleyen) b.Unregister(null); base.OnFormClosed(e); }

    protected override void Acildi(bool oldu) { if (oldu) _acildi(); }
    protected override void Coktu(CoreWebView2ProcessFailedKind tur) { if (tur is CoreWebView2ProcessFailedKind.BrowserProcessExited) Sonuc = Bitis.YenidenAc; base.Coktu(tur); }

    protected override async void YeniPencere(object? s, CoreWebView2NewWindowRequestedEventArgs e)
    {
        if (e.Name != TelefonPenceresi.Ad || e.Uri is not ("" or "about:blank") && !Gezinme.Ic(e.Uri, Ayar.Yerel)) { base.YeniPencere(s, e); return; }
        e.Handled = true; if (_telefon is not null || _ortam is null) return;
        using var bekle = e.GetDeferral(); _telefon = new(Ayar, Gunluk, BackColor, this); _telefon.FormClosed += (_, _) => _telefon = null;
        try { await _telefon.Bagla(_ortam, e); } catch (Exception x) when (x is InvalidOperationException or System.Runtime.InteropServices.COMException) { Gunluk.Yaz("telefon görünümü açılmadı " + x.Message); _telefon?.Close(); }
        finally { bekle.Complete(); }
    }

    void OneGetir()
    {
        if (WindowState == FormWindowState.Minimized) Yerli.OneGetir(Handle); // eski hâline (tam ekran ya da normal) döner
        Activate(); Yerli.OneGetir((_ekran as Form ?? this).Handle);
    }
    void SetupKapat() { Gunluk.Yaz("setup kapattı"); _ekran?.Close(); Close(); }
    void AdresSor()
    {
        if (_ekran is not null) { _ekran.Activate(); return; }
        using var e = _ekran = new Ekran(Adres.Yaz(Ayar.Hedef!)); e.StartPosition = FormStartPosition.CenterParent; OneGetir(); e.ShowDialog(this); _ekran = null;
        if (e.Secilen is not { } yeni || yeni == Ayar.Hedef) return;
        PcAyar.Yaz(Ayar.Kok, yeni); Gunluk.Yaz("adres değişti"); Sonuc = Bitis.AdresDegisti; Close();
    }

    /// <summary>Eski adresin oturumu silinir; gönderilmemiş değişiklik kaybolmasın diye cihazdaki liste kopyası durur.</summary>
    protected override Task Kapanirken(CoreWebView2 c) { _telefon?.Close(); if (Sonuc == Bitis.AdresDegisti) c.CookieManager.DeleteAllCookies(); return Task.CompletedTask; }

    protected override void YeriSakla(string? zemin)
    {
        if (zemin is null)
        {
            var r = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            _yer = _yer with { X = r.X, Y = r.Y, En = r.Width, Boy = r.Height, Tam = WindowState == FormWindowState.Maximized || WindowState == FormWindowState.Minimized && _yer.Tam };
        }
        else if (RenkDeseni().Match(zemin) is { Success: true } m) _yer = _yer with { Zemin = int.Parse(m.Groups[1].Value) << 16 | int.Parse(m.Groups[2].Value) << 8 | int.Parse(m.Groups[3].Value) };
        _yer.Yaz(Ayar.Kok);
    }
}
