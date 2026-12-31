using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Http;

namespace BrickLab.PC;

/// <summary>
/// Ana sayfadaki güncelleme şeridinin uçları (kaynaklar/pcguncelle.js). Köken denetimi Isle'de yapılmıştır.
///   GET  /pc/guncelleme          {var:false} ya da {var:true, surum, tarih, notlar, durum:"hazir|iniyor|kuruluyor|hata", yuzde, hata}
///   POST /pc/guncelleme/baslat   indirir ve kurar; aynı yanıtı verir. Yeni sürüm yoksa 409
/// </summary>
sealed partial class Iletici
{
    async Task GuncelleIsle(HttpContext c, string yol, bool oku)
    {
        var baslat = yol == "/pc/guncelleme/baslat";
        if (!baslat && yol != "/pc/guncelleme") { await Hata(c, 404, "Bulunamadı"); return; }
        if (baslat ? !HttpMethods.IsPost(c.Request.Method) : !oku) { await Hata(c, 405, "İzin yok"); return; }
        if (baslat && _guncelle?.Baslat() != true) { await Hata(c, 409, "Yeni sürüm yok."); return; }
        await Json(c, 200, _guncelle?.Durum() ?? new JsonObject { ["var"] = false });
    }
}
