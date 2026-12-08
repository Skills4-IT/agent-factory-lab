# Zelfstudielab: van issue naar pull request met een agent factory

In dit lab geef je een agent factory een echte GitHub-issue. De factory beoordeelt de opdracht, kiest een gespecialiseerd agentprofiel en laat GitHub Copilot coding agent een oplossing voorstellen in een pull request (PR). Jij controleert de resultaten en houdt de beslissing over de merge.

**Tijdsduur:** ongeveer 45–75 minuten, exclusief eventuele inrichting door een beheerder.

**Je oefent met:** GitHub Issues, GitHub Actions, GitHub Agentic Workflows, Copilot coding agent, custom agents, skills en menselijke review.

## Leerdoelen

Na dit lab kun je:

- uitleggen hoe een agent factory verschilt van een handmatige multi-agent workflow;
- een issue schrijven met een afgebakende scope en toetsbare acceptatiecriteria;
- een factory starten en de routing en voortgang op GitHub volgen;
- een PR beoordelen met behulp van code, testresultaten en acceptatiecriteria;
- uitleggen welke beslissingen bij een mens blijven en waarom.

## Theorie: wat is een agent factory?

Een **multi-agent workflow** beschrijft hoe gespecialiseerde agents samenwerken. Bij een handmatige workflow kiest een gebruiker bijvoorbeeld zelf achtereenvolgens een Product-, Builder- en Reviewer-agent.

Deze **begrensde agent factory** automatiseert een deel van die organisatie. Een GitHub-event start een intake-agent, die de opdracht beoordeelt en een coding agent met een passend profiel kan aansturen. De agents krijgen geen onbeperkte vrijheid: de cursist kiest de route en een mens beoordeelt de PR.

Na het handmatige drie-agentenlab herken je dezelfde behoefte aan een duidelijke opdracht, uitvoering en review. Hier selecteer je de coding agent niet bij elke overdracht zelf: het routelabel start de intake. Je gebruikt een afzonderlijke voorbeeldapp; de app uit lab 1 overzetten is niet nodig.

```mermaid
flowchart LR
    I[GitHub issue] --> H{Mens kiest routelabel}
    H -->|factory:feature-ready| F[Feature-intake]
    H -->|factory:bug-ready| B[Bug-intake]
    F --> C[Copilot: feature-builder]
    B --> D[Copilot: bug-fixer]
    C --> P[Pull request]
    D --> P
    P --> T[GitHub Actions: tests]
    T --> R[Menselijke review en mergebesluit]
```

### Onderdelen van deze factory

| Onderdeel | Taak |
| --- | --- |
| **GitHub-issue** | Beschrijft het probleem, de scope en de acceptatiecriteria. |
| **Routelabel** | Is de bewuste menselijke startknop voor de feature- of bugroute. |
| **GitHub Agentic Workflow** | Controleert het issue en kan Copilot toewijzen via een begrensde *safe output*: een expliciet toegestane schrijfactie. |
| **Custom agent** | Is een gespecialiseerd profiel, zoals `feature-builder` of `bug-fixer`. |
| **Skill** | Beschrijft een herbruikbare werkwijze, bijvoorbeeld hoe je een issue controleert of een wijziging test. |
| **Copilot coding agent** | Onderzoekt de code, maakt een wijziging en stelt die voor in een PR. |
| **GitHub Actions** | Voert de geconfigureerde tests uit op de PR. |
| **Mens** | Controleert scope, resultaten en risico's en beslist over de merge. |

De profielen komen uit een **vaste catalogus**; de factory maakt geen willekeurige nieuwe agents aan. De reviewer is optioneel en wordt niet automatisch gestart. Automatische merge en deployment vallen buiten dit lab.

## Wat ga je bouwen?

Je werkt met een kleine takenlijst die al in deze repository staat. De app kan taken toevoegen, afronden, heropenen en verwijderen, en bewaart de lijst na herladen.

Je geeft de factory een feature-opdracht: **voeg een knop toe die alle afgeronde taken wist, maar open taken laat staan**. Je beoordeelt de voorgestelde wijziging zelf voordat je aan een merge denkt.

## Benodigdheden en veiligheid

- Een GitHub-account met toegang tot Copilot coding agent.
- Een **voor dit lab ingerichte GitHub-repository** met deze bestanden, ingeschakelde GitHub Actions en voldoende rechten om issues en routelabels te beheren. Gebruik de repository die je docent of organisatie hiervoor heeft aangewezen; werk niet ongevraagd in een gedeelde repository.
- Een repositorybeheerder die de onderstaande instellingen kan controleren. Bij een gedeelde cursusrepository kunnen deze al zijn ingericht.
- Node.js voor de lokale tests. Python is optioneel om de app lokaal te bekijken.
- Optioneel: VS Code en Copilot Chat voor de GitHub MCP-oefening.

> **Veiligheid:** gebruik uitsluitend fictieve gegevens. Een publieke repository maakt issues, code, PR's en veel logs openbaar. Plaats nooit tokens, persoonsgegevens of productiegegevens in een issue, prompt, bestand of log. Het aanroepen van agents en Actions kan kosten of gebruikslimieten opleveren. Houd je aan het beleid van je organisatie.

### Controle door de repositorybeheerder

Vraag de beheerder zo nodig om dit **vooraf** te regelen; als cursist hoef je geen rechten te verbreden of secrets te kunnen lezen:

1. Controleer dat Copilot coding agent beschikbaar is voor de repository en dat GitHub Actions is ingeschakeld.
2. Controleer dat de workflows `Factory - feature route`, `Factory - bug route` en `CI` op de default branch staan. De bronbestanden en hun gegenereerde `.lock.yml`-bestanden moeten daar aanwezig zijn.
3. Controleer dat de labels `factory:feature-ready` en `factory:bug-ready` bestaan en dat deelnemers het afgesproken label mogen toevoegen.
4. Configureer Copilot-gebruik voor Agentic Workflows volgens het organisatiebeleid: gebruik organisatiebilling voor Copilot CLI als dat is toegestaan, of configureer het toepasselijke `COPILOT_GITHUB_TOKEN`-secret.
5. Configureer het Actions-secret `GH_AW_AGENT_TOKEN` voor de agenttoewijzing. Gebruik een goedgekeurde fine-grained PAT die alleen toegang heeft tot de labrepository: **Metadata: read** en **Actions, Contents, Issues en Pull requests: read/write**. Sla de waarde alleen op als secret; deel deze niet met cursisten.
6. Stel branch protection in: vereis een PR, de geslaagde statuscheck `test` en menselijke goedkeuring. Beperk directe pushes en automatische merges volgens het organisatiebeleid. Een kopie of fork neemt deze instellingen en secrets niet vanzelf over.

Als je geen toegang of toestemming hebt, stop dan bij het controlepunt en bespreek dit met de beheerder. De factory is pas end-to-end te demonstreren wanneer de vereisten zijn ingericht.
De beschikbare inrichting is nog niet end-to-end met een echte agenttoewijzing bevestigd. Controleer daarom de feitelijke run, toewijzing en PR; vermeld een eventuele blokkade.

## Stap 1 — Verken de bestaande app

Open de ingerichte labrepository en bekijk de volgende bestanden:

- [index.html](index.html) en [src/app.js](src/app.js): de gebruikersinterface en opslag.
- [src/tasks.js](src/tasks.js): de taakbewerkingen.
- [tests/tasks.test.js](tests/tasks.test.js): de bestaande tests.

Wil je de app lokaal bekijken? Clone dan je aangewezen labrepository, open de repositorymap in een terminal en voer uit:

```powershell
npm test
python -m http.server 8000
```

Open `http://localhost:8000` en probeer een taak toe te voegen, af te ronden en na herladen terug te vinden. Stop de server met `Ctrl+C`.

**Controlepunt:** `npm test` slaagt en je kunt uitleggen wat de app al kan. Heb je lokaal geen Node.js of Python? Je kunt de rest van het lab op GitHub volgen, maar noteer dat je deze lokale controles niet hebt uitgevoerd.

## Stap 2 — Onderzoek de factory

Lees deze bestanden in je repository:

1. [factory-feature.md](.github/workflows/factory-feature.md): wat gebeurt er na het featurelabel?
2. [factory-bug.md](.github/workflows/factory-bug.md): wat verschilt er bij een bug?
3. [feature-builder.agent.md](.github/agents/feature-builder.agent.md): wat mag de feature-agent doen?
4. [agent-ready-issue/SKILL.md](.github/skills/agent-ready-issue/SKILL.md): wanneer is een issue duidelijk genoeg?

**Controlepunt:** je ziet dat `factory:feature-ready` naar `feature-builder` routeert en `factory:bug-ready` naar `bug-fixer`. De intake is geïnstrueerd om bij ontbrekende informatie een vraag te stellen in plaats van toe te wijzen. Omdat de beoordeling door een AI-agent gebeurt, moet je de daadwerkelijke uitkomst altijd zelf controleren.

## Stap 3 — Maak een agent-ready issue

Ga op GitHub naar de aangewezen repository en kies **Issues → New issue → Feature request**. Vul de velden als volgt in:

**Titel**

```text
Voeg een knop toe om afgeronde taken te wissen
```

**User outcome**

```text
Als gebruiker wil ik afgeronde taken in één keer kunnen verwijderen,
zodat mijn takenlijst overzichtelijk blijft.
```

**Acceptance criteria**

```text
- De knop verwijdert alleen afgeronde taken.
- Open taken blijven staan.
- Na herladen is de bijgewerkte lijst nog steeds correct.
- Er is een test voor het verwijderen van afgeronde taken.
```

**Scope and non-goals**

```text
Scope: alleen de bestaande takenlijst.
Niet-doelen: geen accounts, backend of nieuwe dependencies.
```

Maak het issue aan. Lees het nogmaals als menselijke opdrachtgever: is het duidelijk wat de gebruiker wil en hoe je elk criterium controleert? Voeg het routelabel pas toe nadat je tevreden bent.

**Controlepunt:** je hebt een issue-URL en vier controleerbare acceptatiecriteria. Het issue is nog niet automatisch aan Copilot toegewezen.

## Stap 4 — Start en volg de factory

1. Voeg in de zijbalk van het issue **alleen** `factory:feature-ready` toe. Dit is de menselijke startbeslissing.
2. Open het tabblad **Actions** en selecteer de run van **Factory - feature route** die bij jouw actie hoort.
3. Volg de run en controleer daarna het issue: is Copilot toegewezen of heeft de intake-agent om meer informatie gevraagd?
4. Wanneer Copilot is toegewezen, open de bijbehorende agent-sessie of gekoppelde PR via GitHub. Volg de voortgang totdat er een PR beschikbaar is.
5. Noteer in je eigen woorden: welk label koos je, welk profiel hoorde daarbij en wat heeft de agent gedaan?

**Verwachte uitkomst:** bij voldoende duidelijke eisen wijst de intake Copilot met `feature-builder` toe. Bij onduidelijkheid hoort de intake een vraag te stellen. Een groene workflow-run op zichzelf bewijst **niet** dat Copilot is toegewezen: controleer ook het issue en de eventuele PR.

Als de intake om verduidelijking vraagt, pas je het issue aan. Verwijder daarna het routelabel en voeg het opnieuw toe om een nieuwe intake-run te starten. Doe dit niet herhaaldelijk bij een technische fout; gebruik dan eerst de tabel bij **Problemen oplossen**.

## Stap 5 — Controleer de pull request

Open de PR en vergelijk **Files changed** met het oorspronkelijke issue. Kijk bij **Checks** naar de CI-check `test`.

| Controle | Wat controleer je? |
| --- | --- |
| Acceptatiecriteria | Is voor elk criterium zichtbaar hoe de wijziging eraan voldoet? |
| Gedrag | Verwijdert de knop alleen afgeronde taken en blijven open taken na herladen staan? |
| Tests | Is er een relevante test toegevoegd en is de `test`-check geslaagd? |
| Scope | Zijn er geen accounts, backend of onnodige dependencies toegevoegd? |
| Gebruik | Heeft de knop een duidelijke naam en werkt hij met het toetsenbord? |

Wil je de app zelf uitproberen? Gebruik een lokale checkout van de **PR-branch**, voer de instructies uit stap 1 uit en test de scenario's uit de tabel. Controleer eerst dat je geen eigen, niet-opgeslagen werk overschrijft. Heb je een scenario niet uitgevoerd, noteer het dan als *niet geverifieerd*.

Je kunt optioneel Copilot Code Review aanvragen via de PR als dit in jouw repository beschikbaar is. Gebruik de uitkomst als hulpmiddel, niet als vervanging voor je eigen beoordeling. De aparte [quality-reviewer](.github/agents/quality-reviewer.agent.md) kan in een ondersteunde Copilot-omgeving ook read-only helpen; deze start niet automatisch.

**Controlepunt:** je kunt per criterium aangeven welk bewijs je hebt gezien. Een succesvolle test is nuttig, maar bewijst niet automatisch dat elk gebruikersscenario en elke toegankelijkheidseis is gecontroleerd.

## Stap 6 — Geef feedback en rond af

Als je een concrete tekortkoming vindt, voeg dan op de PR een reviewcommentaar toe. Vraag indien mogelijk Copilot om gericht aan te passen, bijvoorbeeld:

```text
@copilot De knop verwijdert ook open taken. Pas de implementatie aan
zodat alleen afgeronde taken worden verwijderd. Voeg een gerichte
regressietest toe en voer de relevante tests opnieuw uit.
```

Gebruik dit voorbeeld alleen als je het probleem werkelijk hebt vastgesteld; vervang het anders door je eigen bevinding. Controleer na een wijziging de nieuwe diff en de nieuwe testresultaten opnieuw. Kun je een probleem niet oplossen of blijft een check falen, bespreek het dan met een beheerder of docent; schakel de check niet uit.

Een menselijke reviewer beslist of de PR goed genoeg is. Op een beschermde branch kan daarvoor een andere bevoegde persoon nodig zijn; je kunt je eigen PR doorgaans niet zelf goedkeuren. **Merge alleen als je daarvoor toestemming hebt**, de vereiste checks geslaagd zijn en de menselijke review is afgerond. Een open, goed beoordeelde PR is voor deze oefening ook een geldig eindpunt.

## Bonus — GitHub MCP in VS Code

MCP kan Copilot Chat toegang geven tot GitHub-context. Dit staat los van de automatische intake en is niet nodig voor de basisopdracht.

1. Open je lokale labrepository in VS Code en bekijk [.vscode/mcp.json](.vscode/mcp.json).
2. Start de geconfigureerde GitHub MCP Server en autoriseer via je eigen GitHub-login als daarom wordt gevraagd. Keur alleen benodigde rechten en toolacties goed.
3. Open Copilot Chat en gebruik bijvoorbeeld deze prompt, met je eigen issue- en PR-nummer:

   ```text
   Lees issue #<nummer> en pull request #<nummer> in deze repository.
   Vat de acceptatiecriteria, gewijzigde bestanden en beschikbare
   checkresultaten samen. Wijzig niets en vermeld wat je niet kunt verifiëren.
   ```

4. Vergelijk het antwoord met de informatie op GitHub. Gebruik het antwoord als ondersteuning, niet als bewijs dat niet-uitgevoerde tests zijn geslaagd.

## Optionele verdieping — onduidelijk issue

Maak een apart issue met een bewust onduidelijke opdracht, bijvoorbeeld “Maak de takenlijst beter.” Voeg na je eigen beoordeling `factory:feature-ready` toe en volg de intake-run. De intake is geïnstrueerd om verduidelijking te vragen en geen coding agent toe te wijzen als essentiële eisen ontbreken. Controleer de werkelijke uitkomst; AI-gedrag is niet gegarandeerd. Sluit het oefenissue volgens de afspraken van je cursusrepository.

## Problemen oplossen

| Probleem | Controle en vervolgstap |
| --- | --- |
| Je kunt geen routelabel toevoegen | Vraag een beheerder om toegang of om het label na jouw controle toe te voegen. |
| Geen workflow-run zichtbaar | Controleer de exacte labelnaam, de default branch en of Actions is ingeschakeld. |
| Intake vraagt om meer informatie | Vul de ontbrekende details aan en verwijder en voeg het label opnieuw toe. |
| Run slaagt, maar Copilot is niet toegewezen | Controleer de run, het issue en eventuele waarschuwingen; laat een beheerder Copilot-toegang en `GH_AW_AGENT_TOKEN` controleren. |
| Workflow faalt bij de Copilot-aanroep | Vraag de beheerder naar Copilot CLI-/billingbeleid en eventuele secretconfiguratie. |
| PR-check faalt of blijft in de wachtrij | Bekijk **Checks** en de Actions-run. Wacht of vraag hulp; beweer niet dat de check is geslaagd. |
| Een criterium is niet te testen | Noteer wat ontbreekt en vraag om hulp; beschouw het niet als goedgekeurd. |

## Zelftoets

Beantwoord voor jezelf:

1. Wat wordt in dit lab automatisch gerouteerd, en wat kies jij zelf?
2. Wat is het verschil tussen een custom agent en een skill?
3. Waarom is een groen intake-resultaat onvoldoende bewijs voor een werkende feature?
4. Welk bewijs heb je voor elk van de vier acceptatiecriteria gezien?
5. Welke risico's beperk je door menselijke review en branch protection?
6. Wat zou je anders moeten inrichten voor een productieomgeving?

Je bent klaar wanneer je het issue, de intake-uitkomst en de PR met beschikbare checks hebt onderzocht, je reviewbevindingen kunt uitleggen en eventuele niet-geverifieerde stappen expliciet hebt genoteerd.

## Verder lezen

- [GitHub: Copilot coding agent via de API](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-via-the-api)
- [GitHub: GitHub Agentic Workflows](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows)
- [GitHub Agentic Workflows: agenttoewijzing en benodigde authenticatie](https://github.github.com/gh-aw/reference/copilot-cloud-agent/)
- [GitHub: GitHub MCP Server instellen](https://docs.github.com/copilot/how-tos/provide-context/use-mcp-in-your-ide/set-up-the-github-mcp-server?tool=vscode)

De [docentengids](DOCENT_GIDS.md) bevat daarnaast een demonstratiescript. Copilot SDK is bewust geen dependency van dit lab en kan als afzonderlijke vervolgmodule worden behandeld.
