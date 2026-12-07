# Agent Factory Lab

Een cursuslab waarin een GitHub-issue door een begrensde, geautomatiseerde agent factory gaat en eindigt als een geverifieerde pull request. De factory gebruikt GitHub Agentic Workflows voor intake en routing, en GitHub Copilot coding agent voor de implementatie.

## Wat maakt dit een factory?

De workflow doet meer dan drie handmatig gekozen agents achter elkaar laten werken:

1. Een maintainer maakt of beoordeelt een issue en kiest een expliciet routelabel.
2. Een GitHub Agentic Workflow controleert of het issue voldoende duidelijk is en routeert het naar een vooraf goedgekeurd Copilot-profiel.
3. Copilot coding agent werkt in een geïsoleerde GitHub-omgeving en opent een pull request.
4. GitHub Actions voert tests uit; een mens beoordeelt de PR en beslist over samenvoegen.

De factory kiest dus uit een **vaste catalogus** van gespecialiseerde profielen op basis van routelabels. Ze maakt geen willekeurige agents aan en merge of deployt niet zelfstandig. Dat houdt het voorbeeld voorspelbaar, uitlegbaar en geschikt voor een organisatiecontext.

```mermaid
flowchart LR
    I[GitHub issue] --> H{Maintainer kiest route}
    H -->|factory:feature-ready| F[Agentic Workflow: feature intake]
    H -->|factory:bug-ready| B[Agentic Workflow: bug intake]
    F --> C[Copilot coding agent: feature-builder]
    B --> D[Copilot coding agent: bug-fixer]
    C --> P[Pull request]
    D --> P
    P --> T[GitHub Actions: tests]
    T --> R[Menselijke review en mergebesluit]
```

## Technologie en componenten

- **GitHub Agentic Workflows (`gh aw`)**: event-gestuurde orchestration en gecontroleerde safe outputs.
- **GitHub Copilot coding agent**: voert de toegewezen ontwikkeltaak uit en opent een PR.
- **Custom agents en skills**: bieden herbruikbare, afgebakende specialismen.
- **GitHub Actions**: valideert elke PR met de tests.
- **GitHub MCP**: optionele uitbreiding voor Copilot Chat in VS Code. De gedeelde `.vscode/mcp.json` gebruikt de officiële remote server; iedere deelnemer autoriseert zelf via OAuth. MCP is niet nodig om de factory-route te demonstreren.

Copilot SDK is bewust geen dependency van deze lab. Gebruik dat eventueel als vervolgmodule om zelf een factory-orchestrator te bouwen.

## Vereisten

- Een GitHub-repository waar je workflows en Actions mag beheren.
- GitHub Actions ingeschakeld.
- GitHub Copilot coding agent beschikbaar voor de repository.
- GitHub CLI en de Agentic Workflows-extensie:

  ```powershell
  gh extension install github/gh-aw
  gh aw compile
  ```

- Voor Copilot-gebruik van GitHub Agentic Workflows moet de organisatie Copilot CLI-workflows toestaan en factureren, of de repository moet een passend `COPILOT_GITHUB_TOKEN` secret hebben.
- Voor `assign-to-agent` is `GH_AW_AGENT_TOKEN` nodig: een fine-grained PAT, beperkt tot deze repository, met metadata read en actions, contents, issues en pull requests read/write. Volg het interne goedkeurings- en tokenbeleid van je organisatie.

> **Belangrijk:** dit is een publieke cursusdemo. Gebruik geen productiegegevens of secrets in issues. De workflows starten alleen wanneer een maintainer een expliciet routelabel toevoegt. Agents openen PR's; een mens blijft verantwoordelijk voor review en merge.

De `main`-branch is ingericht met branch protection: een PR, één menselijke goedkeuring, de geslaagde statuscheck `test` en opgeloste reviewconversaties zijn vereist. Directe pushes, force pushes en verwijderen van de branch zijn geblokkeerd.

## Aan de slag

1. Lees de [docentengids](DOCENT_GIDS.md) en controleer de repository-instellingen en vereiste secrets.
2. Controleer dat de labels `factory:feature-ready` en `factory:bug-ready` bestaan.
3. Maak een testissue met het feature- of bugtemplate. Controleer de inhoud voordat je een van de routelabels toevoegt.
4. Voeg **één** routelabel toe. De bijbehorende workflow controleert de opdracht en wijst die, als het issue voldoende duidelijk is, toe aan het gekoppelde Copilot-profiel.
5. Volg de coding-agent-sessie en de PR. De CI-workflow voert `npm test` uit.
6. Bekijk de wijzigingen, checks en eventuele reviewbevindingen. Merge alleen na menselijke goedkeuring.

Als een issue niet duidelijk genoeg is, hoort de workflow om ontbrekende informatie te vragen en geen coding-agent-taak te starten.

## Lokaal ontwikkelen

Voer de tests uit met:

```powershell
npm test
```

Je kunt de webapp lokaal bekijken met een statische server, bijvoorbeeld:

```powershell
python -m http.server 8000
```

Open daarna `http://localhost:8000`. Stop de server met `Ctrl+C`.

## Agentcatalogus

| Route | Custom agent | Bedoeld voor |
| --- | --- | --- |
| `factory:feature-ready` | `feature-builder` | Een afgebakende feature implementeren met tests. |
| `factory:bug-ready` | `bug-fixer` | Een reproduceerbare fout onderzoeken en gericht herstellen. |
| Handmatige PR-review | `quality-reviewer` | Wijzigingen tegen eisen en testbewijs beoordelen; niet zelf aanpassen. |

De routelabels zijn een bewuste menselijke controle vóór agent-uitvoering. De reviewer is een aparte, optionele rol; de mergebeslissing blijft altijd bij een mens.

## Bestanden

- `.github/workflows/factory-feature.md` en `.github/workflows/factory-bug.md`: issue-intake en routing.
- `.github/workflows/ci.yml`: testgate voor pull requests.
- `.github/agents/`: profielen die aan de routes gekoppeld zijn.
- `.github/skills/`: herbruikbare instructies voor intake, implementatie en review.
- `.vscode/mcp.json`: optionele GitHub MCP Server-configuratie voor VS Code.
- `DOCENT_GIDS.md`: lesopzet, exacte prompts en controlepunten.
- `src/` en `tests/`: kleine takenlijst-app als veilig oefendoel.
