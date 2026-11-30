# Central de Chamados SLA

Projeto individual de Vitor Costa (@VitorBonaretti). O sistema registra chamados de suporte, calcula prazos pela prioridade, lista pendências e escalona chamados vencidos.

## Instalação e uso

Requer Node.js 22.13 ou superior.

```sh
git clone https://github.com/VitorBonaretti/central-chamados-sla.git
cd central-chamados-sla
npm ci
npm start -- open critical "Rede indisponível"
npm start -- open standard "Configurar impressora"
npm start -- list
npm start -- sweep
```

Copie o campo `id` e execute `npm start -- resolve ID_DO_CHAMADO`. Chamados críticos vencem em 30 minutos e chamados padrão em quatro horas corridas. `sweep` verifica prazos sob demanda. `SLA_DATABASE` seleciona o arquivo SQLite. O padrão é `tickets.sqlite` no diretório atual.

```sh
npm run lint
npm run format:check
npm test
```

## Documentação

1. [Contexto](docs/1-contexto.md)
2. [Qualidade](docs/2-qualidade.md)
3. [Arquitetura](docs/3-arquitetura.md)
4. [SOLID](docs/4-solid.md)
5. [Clean Code](docs/5-clean-code.md)
6. [GoF](docs/6-gof.md)
7. [Observabilidade](docs/7-transversal.md)
8. [Conclusão e referências](docs/8-conclusao.md)

[Decisões de arquitetura](adrs) · [Fontes Mermaid](diagrams)
