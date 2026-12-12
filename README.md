# Mein Abnehm-Tracker – iPhone-Web-App

## Funktionen
- Dashboard mit Gewichtsverlauf und Kennzahlen
- Gewichtseinträge mit Datum, Tageszeit und Notiz
- Taillenumfang
- Ernährungstagebuch: Kalorien, Protein, Kohlenhydrate, Fett und Salz
- Zieleinstellungen
- JSON-Backup exportieren und importieren
- Offline-Nutzung nach erstem Laden (Service Worker)

## iPhone-Installation
Eine PWA kann auf iOS nicht direkt aus einer ZIP-Datei als installierbare App eingerichtet werden. Sie muss über eine HTTPS-Adresse bereitgestellt werden.

1. Lade den ZIP-Inhalt auf einen statischen HTTPS-Host (z. B. einen privaten Webspace oder einen statischen Hosting-Dienst).
2. Öffne die HTTPS-Adresse in Safari auf dem iPhone.
3. Tippe auf „Teilen“ und anschließend „Zum Home-Bildschirm“.
4. Öffne die App über das neue Symbol.

## Datenschutz / Datenspeicherung
Die Einträge werden in `localStorage` dieses Browsers gespeichert. Es gibt keinen Server und keinen Account. Die Daten bleiben auf diesem Gerät und in diesem Browserprofil. Browserdaten löschen oder die Website-Daten entfernen kann die Einträge löschen. Deshalb regelmäßig über „Daten exportieren“ ein JSON-Backup erstellen. Die Exportdatei enthält deine Einträge; bewahre sie entsprechend vertraulich auf.

## Wichtige technische Hinweise
- Die App ist ein PWA-Prototyp und benötigt HTTPS für Service Worker und zuverlässige Installation.
- Diagramme und Funktionen laufen lokal. Google Fonts sind optional und werden nur geladen, wenn eine Internetverbindung besteht; Systemschriften dienen als Fallback.
- Die Startwerte sind vorläufig: Startgewicht 103,9 kg, Zielgewicht 90 kg, Kalorienziel 2.200 kcal und Proteinziel 140 g. Diese Werte lassen sich in der App ändern.
- Es ist keine automatische Synchronisierung eingebaut.
