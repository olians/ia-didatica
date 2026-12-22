# DIDA 0.3 — Bairro do Amanhã (22/12/2026)

Base: primeiro incremento da Etapa 4 e do DIDA 0.2; branch `feature/dida-03` separada. Sem publicação na main.

## Plano e critérios de aceitação
1. Expandir de três para seis missões, cobrindo todas as habilidades do mapa. As três novas atividades terão mecânicas próprias e variantes para as três dificuldades.
2. Evoluir a campanha em dois bairros. Desbloquear o segundo ao concluir a praça; oferecer prática livre e atalhos pedagógicos sem pré-requisitos; celebrar somente depois das seis missões.
3. Acrescentar três NPCs e edifícios originais ao cenário 3D. Manter a escolha por toque/teclado e a equivalência no modo leve, sem Three.js.
4. Migrar o diário com IDs estáveis para v2 e preservar o snapshot anterior. Não salvar respostas, dados pessoais, eventos de telemetria ou identificadores de usuários.
5. Atualizar descrições, mapa de competências e uso pedagógico. Verificar os três níveis e as rotas existentes com testes unitários e Chromium.

## Entrega
- Estação da memória: selecione instruções importantes com orçamento de cartões; compare ao objetivo. Não é uma contagem real de tokens.
- Oficina do escudo: monte um pacote mínimo para tarefa fictícia, deixando dados desnecessários de fora; exemplos não contêm dados reais.
- Jornal da festa: selecione afirmações confirmadas por fonte fictícia; revise e declare apoio de IA conforme a regra da atividade.
- Campanha e prática livre; diário por bairro e modo, escolhas acessíveis por botões, prévia textual interativa, recompensa visual e novas construções procedurais.
- Compatibilidade com progresso v1, URLs públicas por missão e diagnóstico offline. O jogo não foi incluído como pacote offline dedicado; a expansão offline e áudio original seguem no plano 0.4.
- O jogo utiliza os recursos visuais existentes e geometria original local. Não há inferência por IA generativa.

## Validação
Executar `python3 verificar_site.py`, `node tests/etapa4_unit.cjs`, `python3 tests/etapa4_smoke.py`, `python3 tests/dida_smoke.py` e demais regressões conforme o workflow. Testes Chromium não substituem inspeção visual manual e testes em aparelhos Android/iOS reais.
