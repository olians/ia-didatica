# DIDA • A Cidade que Aprende

Sirva a raiz do projeto por HTTP e abra /dida/. Os recursos são locais. Use toque, clique ou as setas e WASD. Os botões dos prédios também aceitam Tab e Enter. O diário grava apenas as missões concluídas por modo em dida-v1. A leitura opcional depende de voz pt-BR instalada. Sem WebGL a seleção de missões continua disponível em modo leve.

## Protótipo 0.2 (branch de desenvolvimento)

- Três moradores (Tijolinho, Verdi e Eco) orientam as missões. A praça recebe novos elementos ao concluir as três atividades.
- O motor 3D é carregado somente ao escolher a praça 3D; o modo leve manual ou automático oferece as mesmas atividades.
- Atalhos públicos `#pedido`, `#reciclagem` e `#fontes` abrem a missão sugerida após a escolha do modo. Não incluem respostas nem identificadores.
- Tutorial, controle de movimento reduzido, foco de teclado e diário integrado ao mapa de competências. O diário pode ser limpo por modo e preserva a chave `dida-v1`.
- Dados originais e regras de classificação isoladas em `missions.js`; lógica de interface em `game.js`, cenário em `world.js`.

### Missões preservadas do protótipo 0.1

A Praça Central reúne três atividades do plano do Neon e a Festa da Pergunta do Muse. O jogador controla Dida. A história e as falas foram condensadas para sessões curtas. As referências visuais da equipe orientaram a modelagem procedural. A tela de entrada e o retrato usam o kit visual V1.

- COM-01 corresponde a m1_o_robo_que_entende_tudo_errado. A casa de leitura responde a cartões por regras.
- LAB-01 corresponde a m2_ensine_um_robo_a_reciclar. O classificador 1-NN usa distância euclidiana em dois atributos didáticos sintéticos. As figuras são ilustrativas. Não há reconhecimento de imagens.
- DET-01 corresponde a m3_o_misterio_da_informacao. Documentos fictícios permitem conferir o aviso da festa.

Para verificar, complete em cada modo, altere um rótulo de treino, examine os resultados e corrija. Tente julgar sem abrir a fonte. Confira a festa, recarregue e abra o diário. Verifique também a versão sem WebGL, o modo leve explícito e os atalhos a partir do mapa. Em Inventor, a colher é um objeto de teste, não de treino: troque o rótulo da lata e compare o resultado.

Three.js r160 distribuído localmente sob MIT. Consulte THREE-LICENSE.txt.
