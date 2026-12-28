"""Lösungen und Erklärungen zum Katalog des Landes Schleswig-Holstein.

Der Katalog nennt keine Lösungen. 382 der 549 Fragen stehen wortgleich im
hessischen Katalog, build.py übernimmt dessen amtliche Lösungen. Hier stehen
die übrigen 167. Sie sind nicht amtlich, sondern abgeleitet aus:

- AFk, GeÖ, Rk, Gk: Fachwissen und ähnlichen Fragen im hessischen Katalog.
- SFk: den Zeichnungen im amtlichen PDF. PICTURES ordnet jeder Frage das freie
  Bild zu, das die App statt der geschützten Zeichnung zeigt.
- LsF: LFischG (Stand Juli 2023), LFischG-DVO (September 2021), BiFVO (Mai 2021)
  und KüFVO (Dezember 2018), sonst Fachwissen.

Am 28.12.2026 mit den amtlichen Lösungen aus Hessen, Sachsen-Anhalt und
Brandenburg, den abgeglichenen aus NRW und dem Gesetzestext verglichen, siehe
docs/dev-log/2026-12-28-bundeslaender.md. SFk 49 ist die Zope: Die Zeichnung hat
rund 69 Schuppen in der Seitenlinie (Zope 66 bis 73, Zobel 47 bis 52).
Der User hat die 14 Lösungen ohne Beleg und SFk 49 am selben Tag geprüft. Für
LsF 49 kam danach ein Beleg aus Bayern und Niedersachsen dazu.
"""

ANSWERS = {
    "AFk": "10c 21b 38c 42b 59a 77c 107b",
    "SFk": "1b 2c 3a 4b 5b 6a 7c 8a 9c 10b 11c 12a 13a 14a 15a 16c 17a 18c 19c 20b 21c 22a 23a 24b 25b 26a 27b 28c 29b 30b 31b 32c 33b 34c 35b 36b 37a 38c 39a 40a 41b 42b 43a 44c 45b 46b 47b 48b 49c 50a 51a 52a 53b 54c 55a 56c 57c 58a 59b 60c 61c 62a 63c 64a 65b",
    "GeÖ": "1b 42c 75a 84c 101a 127b",
    "Rk": "37c 49a 51c",
    "Gk": "1a 8a 17a 32a 65c 69b 71c 82b",
    "LsF": "1a 2c 3b 4c 5a 6b 7c 8c 9c 10a 11a 12a 13a 14b 15a 16c 17a 18c 19c 20a 21c 22a 23c 24b 25a 26c 27b 28a 29b 30c 31b 32c 33b 34b 35b 36a 37c 38a 39b 40a 41b 42b 43b 44b 45c 46a 47a 48b 49c 50b 51a 52a 53c 54b 55b 56b 57b 58b 59a 60c 61a 62c 63c 64a 65c 66b 67a 68a 69b 70a 71a 72a 73c 74b 75b 76c 77c 78a",
}

# Bilder zu SFk 1 bis 65, Namen wie in src/data/images.json
PICTURES = """
aland hering lachs bachforelle neunauge schmerle barbe
bitterling blaubandbaerbling brasse doebel kabeljau dreistachliger-stichling elritze
aesche stint aal schlammpeitzger wels finte flussbarsch
giebel gruendling hasel hecht karausche wildkarpfen kaulbarsch
maifisch meerforelle meerneunauge moderlieschen muehlkoppe zwergstichling quappe
rapfen regenbogenforelle rotauge rotfeder nordseeschnaepel schleie schneider
zwergwels schwarzmundgrundel spiegelkarpfen steinbeisser ukelei zander zope
guester wittling kabeljau flunder scholle kliesche steinbutt
makrele hornhecht koehler wolfsbarsch meeraesche aalmutter petermaennchen
sandaal stoer
""".split()

NOTES = {
    "LsF2": "Das LFischG nennt wissenschaftliche Zwecke als Grund für Ausnahmen (§ 30).",
    "LsF8": "In Küstengewässern ist neben der oberen Fischereibehörde die Wasserschutzpolizei zuständig (§ 43 LFischG).",
    "LsF9": "§ 36 LFischG verbietet es, gebrauchsfertige Fanggeräte dort mitzuführen.",
    "LsF11": "Das Fischereirecht umfasst auch Laich und Brut (§ 3 LFischG).",
    "LsF14": "Die Anlage nennt zum Beispiel Eider, Stör, Trave und Elbe.",
    "LsF18": "Die Pflicht zur Kennzeichnung der Löcher steht in § 11 der Binnenfischereiverordnung.",
    "LsF20": "Die Küstenfischereiverordnung verbietet stechende Fanggeräte wie Speere und Harpunen.",
    "LsF21": "Das Verbot gilt auch 25 m ober- und unterhalb des Fischwegs (§ 34 LFischG).",
    "LsF29": "Die Hegepflicht gilt nur für offene Binnengewässer (§ 3 LFischG).",
    "LsF39": "Gemeint sind dauerhaft am Ufer oder im Gewässerbett befestigte Anlagen (§ 18 LFischG).",
    "LsF44": "So steht es in § 8 der Binnenfischereiverordnung.",
    "LsF48": "Ein Pachtvertrag läuft mindestens zwölf Jahre. Ausnahmen lässt die obere Fischereibehörde zu (§ 12 LFischG).",
    "LsF49": "Auch Behörden in Bayern und Niedersachsen nennen saubere Flaschen aus Glas oder Kunststoff mit mindestens 1 Liter. Wie viel Wasser insgesamt nötig ist, geben sie verschieden an.",
    "LsF61": "Lebende Wirbeltiere sind als Köder verboten (§ 39 LFischG).",
    "LsF64": "Der Verpächter legt den Vertrag innerhalb eines Monats der oberen Fischereibehörde vor (§ 12 LFischG).",
    "LsF69": "Diese Maße stehen in § 11 der Durchführungsverordnung zum LFischG.",
    "LsF71": "Zwei Flaggen übereinander stehen an den Enden einer Reihe, rot bei Netzen, schwarz bei Aalreusen.",
    "LsF76": "Ein Hegeplan gilt drei bis fünf Jahre (§ 21 LFischG).",
}
