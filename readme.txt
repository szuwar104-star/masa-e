MASAŻE — PWA — WERSJA NETLIFY

Wgraj CAŁĄ zawartość tego folderu do głównego katalogu witryny Netlify:

index.html
manifest.json
sw.js
icons/
  icon-192.png
  icon-512.png
  icon-512-maskable.png

Po wdrożeniu aplikacja powinna działać pod:
https://masaze-wizyty.netlify.app/

Nie zmieniaj nazw plików ani struktury katalogów.

PWA wymaga HTTPS. Netlify zapewnia HTTPS.

Po aktualizacji starej wersji na telefonie może być konieczne:
1. zamknięcie aplikacji,
2. ponowne wejście na stronę,
3. odczekanie kilku sekund na aktualizację service workera,
4. ewentualnie usunięcie starego skrótu/aplikacji i zainstalowanie ponownie.

Dane wizyt i kosztów są przechowywane lokalnie w przeglądarce (localStorage).

NOWOŚCI:
- Na stronie "Wizyty" są dwa nowe przyciski:
  • "Do klienta" — kopiuje gotową odpowiedź (cennik 120 zł / 60 min,
    80 zł / 30 min, dojazd lub u mnie, po potwierdzeniu terminu) i otwiera
    systemowe "Udostępnij" (Messenger, WhatsApp, SMS…).
  • "Post na FB" — kopiuje gotowe ogłoszenie i od razu otwiera aplikację
    Facebooka (bez aplikacji — stronę m.facebook.com). Facebook nie pozwala
    wstawić tekstu do posta automatycznie, więc w polu posta: przytrzymaj → Wklej.
  Oba teksty można zmienić w Ustawieniach → "Gotowe teksty".
- Można dodać wizytę na przyszłość bez wpisywania kwoty (zostaw pole "Kwota"
  puste) — pojawi się na liście z tagiem "zaplanowana". Wróć do niej później
  i uzupełnij kwotę, gdy wizyta się odbędzie.
- W Ustawieniach → "Powiadomienia o wizytach" można włączyć przypomnienia:
  wieczorem dzień przed wizytą i rano w dniu wizyty. To lokalne powiadomienia
  przeglądarki/telefonu (nie serwerowy push), więc działają najpewniej, gdy
  aplikacja jest zainstalowana i od czasu do czasu otwierana. Na Androidzie
  (Chrome) może dodatkowo sprawdzać w tle; na iPhone tylko przy otwartej apce.
- Zakładka "Wizyty" ma teraz przełącznik Lista / Tydzień. Widok tygodnia
  pokazuje wizyty na siatce godzinowej, pozwala przełączać tygodnie i stuknąć
  puste miejsce, żeby dodać wizytę o tej porze. Wizyty, które nakładają się
  czasowo, są oznaczone czerwoną obwódką, a przy zapisie aplikacja pyta,
  czy zapisać mimo kolizji.
- Wizyta ma teraz opcjonalne pole "Czas trwania (min)" — używane do rysowania
  siatki tygodnia i wykrywania kolizji (domyślnie 60 minut, można ustawić
  swoją wartość domyślną w Ustawieniach).
