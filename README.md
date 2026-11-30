# Pirsch in Südtirol

Eine Jagdsimulation im Browser. Du erstellst deinen Jäger, übst mit Jagdaufseher Michael am Schießstand und gehst dann auf die Pirsch. Punkte gibt es nur für Wild, das im gewählten Monat Jagdzeit hat.

## Spielen

Öffne `public/index.html` im Browser oder rufe die veröffentlichte Seite auf.

| Taste | Aktion |
| --- | --- |
| Rechte Maustaste (halten) | Durchs Zielfernrohr zielen |
| Rechte Maustaste kurz / E | Zielfernrohr an/aus (Touchpad) |
| Linke Maustaste / F / Enter | Schuss |
| Leertaste (halten) | Luft anhalten |
| Mausrad | Vergrößerung 2,5× bis 8× |
| R | Nachladen |
| A / D | Blick schwenken |
| J | Jagdkalender (Pause) |
| M | Ton an/aus |
| K | Kugel-Kamera an/aus (Klick überspringt sie) |

**Handy:** quer halten (Knopf „Vollbild“ im Titel). Finger ziehen = Fadenkreuz bewegen, am Rand schwenken. Knöpfe: Zielen, Atem (halten), Schuss, Laden. Tippen überspringt die Kugel-Kamera.

## Aufbau

- `public/index.html` – Seite und Menüs
- `public/style.css` – Gestaltung
- `public/game.js` – Spiellogik, Grafik (Canvas) und Ton (Web Audio)
- `public/_headers` – Sicherheits-Header für Cloudflare Pages

Es gibt keinen Server, keine Datenbank und keine Abhängigkeiten. Der Jäger wird nur im Browser des Spielers gespeichert (`localStorage`).

## Veröffentlichen mit Cloudflare Pages

- Build-Befehl: leer lassen
- Ausgabeverzeichnis: `public`

## Jagdzeiten

Vereinfacht auf ganze Monate, nach Landesgesetz Nr. 14/1987, Art. 4 (Südtirol). Das Spiel ist keine Rechtsauskunft.
