# Docentengids: van issue naar geverifieerde PR

**Duur:** ongeveer 30–45 minuten

**Leerdoel:** laten zien hoe een issue eventgestuurd door intake, agentselectie, coding agent, CI en menselijke review stroomt.

**Demo-app:** de kleine takenlijst in `src/`.
**Autonomie:** agents kunnen analyseren, code wijzigen, tests uitvoeren en PR's openen. Een mens start de route, beoordeelt wijzigingen en beslist over merge. Er is geen automatische deployment.

## Vooraf eenmalig instellen

Voer dit uit voordat je de les geeft:

1. Controleer dat Copilot coding agent beschikbaar is in deze repository en dat GitHub Actions is ingeschakeld.
2. Laat een organisatiebeheerder controleren of GitHub Agentic Workflows Copilot CLI-gebruik mag factureren. Als de organisatie dat niet toestaat, configureer dan het door GitHub ondersteunde `COPILOT_GITHUB_TOKEN`-secret.
3. Maak een fine-grained PAT voor uitsluitend deze repository en sla die op als repository Actions secret `GH_AW_AGENT_TOKEN`. Ken alleen de vereiste rechten toe: metadata read; actions, contents, issues en pull requests read/write. Gebruik geen PAT in een bestand, issue of prompt.
4. Controleer dat de labels `factory:feature-ready` en `factory:bug-ready` bestaan.
5. Compileer gewijzigde workflow-bronbestanden en commit zowel de `.md`-bronnen als de gegenereerde `.lock.yml`-bestanden:

   ```powershell
   gh aw compile
   ```

6. Controleer in GitHub Actions dat de twee factory-workflows en de CI-workflow beschikbaar zijn. Test eerst met een klein, niet-gevoelig issue.
7. Controleer voor de gebruikte repository de branch protection: vereis een PR, menselijke goedkeuring, de CI-check `test` en opgeloste reviewconversaties. Instellingen en secrets worden niet automatisch overgenomen in een andere repository of fork.

**Let op:** als organisatiebeleid, Copilot-entitlement of PAT-toestemming ontbreekt, kan de route veilig stoppen vóór toewijzing. Los dat op met een beheerder; verbreed niet zomaar tokenrechten.

## Demonstratie

### 1. Leg de factory uit — 3 minuten

Toon de flow in `README.md`. Benadruk het onderscheid:

- De **Agentic Workflow** is de event-trigger en router; hij gebruikt beperkte safe outputs.
- De **Copilot coding agent** is de uitvoerder die de codewijziging en PR maakt.
- De **custom agents** zijn vooraf gedefinieerde profielen die per label worden gekozen.
- **CI en menselijke review** zijn de kwaliteits- en goedkeuringspoorten.

Vertel expliciet dat dit geen onbeperkte agentzwerm is: de factory routeert naar een beheerde catalogus.

### 2. Maak een issue — 5 minuten

Maak via GitHub een issue met het featuretemplate. Gebruik bijvoorbeeld:

```text
Titel: Voeg een knop toe om afgeronde taken te wissen

Als gebruiker wil ik afgeronde taken in één keer kunnen verwijderen,
zodat mijn takenlijst overzichtelijk blijft.

Acceptatiecriteria:
1. De knop verwijdert alleen afgeronde taken.
2. Open taken blijven staan.
3. Na herladen is de bijgewerkte lijst nog steeds correct.
4. Er is een test voor het verwijderen van afgeronde taken.

Scope: alleen de bestaande takenlijst.
Niet-doel: geen accounts, backend of nieuwe dependencies.
```

Laat de deelnemers eerst de scope en criteria controleren. Voeg nog geen routelabel toe zolang het issue onduidelijk is.

### 3. Start de factory met een routelabel — 2 minuten

Voeg `factory:feature-ready` toe. Voor een bug gebruik je een ander issue en `factory:bug-ready`.

Wijs aan dat het label een **bewuste menselijke startknop** is. De `factory-feature`- of `factory-bug`-workflow start, controleert of de opdracht bruikbaar is en vraagt Copilot alleen bij voldoende duidelijkheid om de taak op te pakken.

### 4. Volg de coding-agent-sessie — 8–15 minuten

Open de Actions-run en vervolgens de Copilot-sessie. Laat zien:

- welk agentprofiel door de route is gekozen;
- hoe de agent de bestaande code en skill-instructies gebruikt;
- welke tests de agent uitvoert;
- hoe de coding agent een PR opent in plaats van rechtstreeks naar de default branch te schrijven.

Vraag de deelnemers om voorspellingen te doen: welke bestanden worden geraakt en welke criteria zijn het belangrijkst? Vergelijk die voorspellingen met de uiteindelijke PR.

### 5. Controleer CI en review — 7–10 minuten

Wacht op de `test`-check en toon `npm test`. Gebruik eventueel `quality-reviewer` voor een read-only beoordeling of vraag Copilot Code Review aan. Beoordeel zelf:

- voldoen de wijzigingen aan alle acceptatiecriteria?
- zijn de tests relevant en geslaagd?
- zijn er toegankelijkheids- of regressieproblemen?
- is de scope beperkt gebleven?

Vraag om aanpassingen via de PR als er iets ontbreekt. Merge niet alleen omdat de agent of review-agent `APPROVED` rapporteert.

### 6. Laat de flow bij onduidelijkheid zien — optioneel, 5 minuten

Maak een tweede issue zonder toetsbare acceptatiecriteria. Voeg het routelabel pas toe nadat deelnemers hebben voorspeld wat de intake hoort te doen. Verwacht dat de intake ontbrekende informatie benoemt en niet routeert. Vul het issue aan en start opnieuw door het label te verwijderen en daarna weer toe te voegen.

## Exacte prompts voor handmatige stappen

De normale start gebeurt met een routelabel. Gebruik deze prompts als je een stap afzonderlijk wilt tonen of als de workflow niet start.

### Product-/issueverheldering

```text
Maak dit issue agent-ready. Herschrijf het doel en de acceptatiecriteria alleen met informatie uit het issue. Markeer ontbrekende beslissingen als vragen; verzin geen producteisen. Stel een route voor (feature of bug), maar wijs geen agent toe en wijzig geen code.
```

### Coding agent handmatig starten

```text
Implementeer dit issue in de bestaande takenlijst. Volg AGENTS.md en de passende skill in .github/skills/. Houd de wijziging beperkt tot de acceptatiecriteria, voeg gerichte tests toe, voer npm test uit en open of werk een pull request bij. Merge of deploy niet.
```

### Read-only PR-review

```text
Review deze pull request tegen het gekoppelde issue en de acceptatiecriteria. Gebruik de evidence-based-review skill. Rapporteer alleen concrete bevindingen met impact en bestands-/regellocatie; wijzig geen bestanden. Noem uitgevoerde checks en wat niet geverifieerd kon worden.
```

### Bonus: GitHub MCP

In VS Code kan een deelnemer de gedeelde `.vscode/mcp.json` starten en de GitHub-login via OAuth autoriseren. Laat GitHub MCP gebruiken om het gekoppelde issue, PR-bestanden, checks en relevante repositorycontext op te halen en vergelijk die context met de PR-review. Houd de factory-start en toewijzing via de expliciete routelabels en GitHub Agentic Workflow. Laat deelnemers alleen de MCP-acties goedkeuren die ze nodig hebben; zet geen tokens in prompts of bestanden.

## Nabespreking

- Waar vindt de automatische routering plaats en waar kiest een mens?
- Wat doet de workflow als een issue niet agent-ready is?
- Welke output mag de intake-agent schrijven en wat blijft read-only?
- Waarom stopt de factory bij een PR in plaats van automatisch te mergen?
- Welke extra governance is nodig voordat je dit aan een gevoeliger repository koppelt?
- Wat zou Copilot SDK kunnen toevoegen als vervolg: eigen taakstatus, agentkeuze of orchestration buiten GitHub Actions?

## Troubleshooting

| Symptoom | Controle |
| --- | --- |
| Geen workflow bij label | Labelnaam, `issues.labeled`-trigger, workflowbestanden op de default branch en Actions-instellingen controleren. |
| Workflow vraagt details maar routeert niet | Vul de ontbrekende acceptatiecriteria aan; verwijder en voeg het routelabel opnieuw toe. |
| Copilot wordt niet toegewezen | `GH_AW_AGENT_TOKEN`, fine-grained PAT-rechten, organisatiegoedkeuring en Copilot coding agent-toegang controleren. |
| Agentic workflow faalt bij Copilot-aanroep | Copilot CLI/Copilot Requests-policy en het optionele `COPILOT_GITHUB_TOKEN` controleren. |
| PR-check faalt | Bekijk de log van de `test`-check en laat de agent de concrete testfout oplossen; schakel checks niet uit om te kunnen mergen. |
