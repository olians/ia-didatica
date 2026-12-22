# DIDA • A Cidade que Aprende

Sirva a raiz do projeto por HTTP e abra /dida/. Os recursos são locais. Use toque, clique ou as setas e WASD. Os botões dos prédios também aceitam Tab e Enter. O diário grava apenas IDs das missões concluídas por modo em `dida-v2`, migrando os três IDs de `dida-v1` sem apagar a versão anterior. A leitura opcional depende de voz pt-BR instalada. Sem WebGL a seleção de missões continua disponível em modo leve.

## Beta 0.4

Abra /offline/#dida e aguarde a confirmação antes de desconectar. O pacote inclui o motor 3D e o modo leve. Links externos à campanha precisam de acesso separado. Os navegadores podem remover o cache.

O diário exibe seis medalhas e um troféu por modo a partir das conclusões existentes. A música original Luzes da praça é opcional, sintetizada localmente por Web Audio e para ao sair ou ocultar a página. Cada missão acende parte da decoração.

## Campanha 0.3

A campanha possui dois bairros com seis moradores e seis descobertas por dificuldade. Complete as três missões da Praça Central para liberar o Bairro do Amanhã. A escolha **Prática livre**, ou links pedagógicos diretos para o segundo bairro, oferece acesso sem pré-requisitos (não conclui nenhuma missão automaticamente). O diário distingue as regiões, permite revisitar missões e mantém as conquistas separadas em Explorador, Inventor e Arquiteto.

| Região | Missão | Mecânica |
| --- | --- | --- |
| Praça Central | Casa de leitura / Tijolinho | Montar e testar um pedido com cartões |
| Praça Central | Reciclagem / Verdi | Treinar e corrigir um classificador 1-NN |
| Praça Central | O mistério / Eco | Conferir fontes fictícias |
| Bairro do Amanhã | Estação da memória / Lumi | Selecionar instruções em uma janela de cartões |
| Bairro do Amanhã | Oficina do escudo / Nino | Montar pacote mínimo de dados fictícios |
| Bairro do Amanhã | Jornal da festa / Íris | Selecionar fatos verificados, revisar e declarar uso de IA |

O cenário procedural alterna três edifícios por bairro, evitando seis rótulos sobrepostos em tela. A festa só é liberada após as seis descobertas de um modo. As atividades são simulações locais com decisões discretas; não há chat, modelo generativo, API, envio de dados ou detecção automática de dados pessoais. A declaração de uso segue a regra fictícia da atividade. Atalhos: `#pedido`, `#reciclagem`, `#fontes`, `#contexto`, `#privacidade`, `#autoria`.

### Recursos da versão 0.2 preservados

- Três moradores (Tijolinho, Verdi e Eco) orientam as missões. A praça recebe recompensa visual por missão; a festa agora depende das seis descobertas.
- O motor 3D é carregado somente ao escolher a praça 3D; o modo leve manual ou automático oferece as mesmas atividades.
- Atalhos públicos `#pedido`, `#reciclagem` e `#fontes` abrem a missão sugerida após a escolha do modo. Não incluem respostas nem identificadores.
- Tutorial, controle de movimento reduzido, foco de teclado e diário integrado ao mapa de competências. O diário pode ser limpo por modo e preserva o snapshot da chave anterior.
- Dados originais e regras de classificação isoladas em `missions.js`; lógica de interface em `game.js`, cenário em `world.js`.

### Missões preservadas do protótipo 0.1

A Praça Central reúne três atividades do plano do Neon e a Festa da Pergunta do Muse. O jogador controla Dida. A história e as falas foram condensadas para sessões curtas. As referências visuais da equipe orientaram a modelagem procedural. A tela de entrada e o retrato usam o kit visual V1.

- COM-01 corresponde a m1_o_robo_que_entende_tudo_errado. A casa de leitura responde a cartões por regras.
- LAB-01 corresponde a m2_ensine_um_robo_a_reciclar. O classificador 1-NN usa distância euclidiana em dois atributos didáticos sintéticos. As figuras são ilustrativas. Não há reconhecimento de imagens.
- DET-01 corresponde a m3_o_misterio_da_informacao. Documentos fictícios permitem conferir o aviso da festa.

Para verificar, complete em cada modo, altere um rótulo de treino, examine os resultados e corrija. Tente julgar sem abrir a fonte. Confira a festa, recarregue e abra o diário. Verifique também a versão sem WebGL, o modo leve explícito e os atalhos a partir do mapa. Em Inventor, a colher é um objeto de teste, não de treino: troque o rótulo da lata e compare o resultado.

Three.js r160 distribuído localmente sob MIT. Consulte THREE-LICENSE.txt.
