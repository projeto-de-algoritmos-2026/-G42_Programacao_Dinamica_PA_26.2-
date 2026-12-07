# UrbanRoutingDelivery - Sistema de Roteamento e Otimização Logística

**Disciplina:** Projeto de Algoritmos - Módulo 4: Programação Dinâmica
**Instituição:** Universidade de Brasília - UnB/FGA
**Professor:** Maurício Serrano
**Semestre:** 2026/2

| Integrante | Matrícula |
| :--- | :--- |
| Thiago Viriato Accioly | 231029340 |
| Marjorie | 231039140 |

---

## Apresentação em Vídeo

[Assistir no YouTube - Apresentação do Módulo 4](https://www.youtube.com/watch?v=i6O5eUhC11A)

---

## Sobre o Projeto e Arquitetura

O **UrbanRoutingDelivery** é um sistema de logística urbana construído de forma incremental ao longo dos quatro módulos da disciplina. Cada módulo acrescenta um novo paradigma de projeto de algoritmos aplicado a um problema real de entregas na malha urbana do Distrito Federal:

| Módulo | Paradigma | Problema resolvido | Complexidade |
| :---: | :--- | :--- | :---: |
| 1 | Grafos | Menor caminho entre regiões (Dijkstra) | $O((V + E) \log V)$ |
| 2 | Algoritmos Ambiciosos | Agenda de entregas sem conflito (Interval Scheduling) | $O(N \log N)$ |
| 3 | Dividir e Conquistar | Par de pontos mais próximos (Closest Pair of Points) | $O(N \log N)$ |
| 4 | Programação Dinâmica | Otimização de carga do veículo (Mochila 0/1) | $O(N \cdot W)$ |

O sistema é organizado em três camadas com responsabilidades bem separadas:

1. **Core em C++17 (CMake):** concentra toda a lógica algorítmica no executável `urban_router`. Cada módulo é acionado por uma flag de linha de comando (`--schedule`, `--closest-pair`, `--knapsack` ou o par `<origem> <destino>` para roteamento) e devolve o resultado em JSON pela saída padrão.
2. **API em Node.js/Express (porta 3000):** expõe os endpoints REST `/api/route`, `/api/schedule`, `/api/closest-pair` e `/api/knapsack`. Valida estritamente cada entrada e invoca o binário com `execFile`, passando os argumentos como vetor. Como nenhum shell é envolvido, caracteres especiais enviados pelo usuário são tratados apenas como dados, eliminando o risco de injeção de comandos.
3. **Frontend em React + Vite + Tailwind CSS:** interface com quatro abas interativas (**Rotas**, **Agenda**, **Agrupar** e **Carga**), uma para cada módulo, que consomem a API e apresentam os resultados de forma visual.

```
UrbanRoutingDelivery/
├── CMakeLists.txt
├── src/
│   ├── main.cpp                    # Interface de linha de comando e saída JSON
│   ├── router.cpp / router.hpp     # Fachada que integra os quatro módulos
│   ├── graphs/                     # Módulo 1: Dijkstra
│   ├── greedy/                     # Módulo 2: Interval Scheduling
│   ├── divide_and_conquer/         # Módulo 3: Closest Pair of Points
│   └── dynamic_programming/        # Módulo 4: Mochila 0/1
├── api/
│   └── server.js                   # API Express (porta 3000)
└── frontend/
    └── src/App.jsx                 # Interface React (porta 5173)
```

---

## Módulos Desenvolvidos

### Módulo 1: Grafos (Dijkstra)

**Local:** `src/graphs/`

A malha urbana do DF é modelada como um **grafo não direcionado e ponderado**, em que os vértices são regiões (Asa Sul, Taguatinga, Lago Sul, entre outras) e as arestas são vias com distâncias associadas. O algoritmo de **Dijkstra**, implementado com fila de prioridade, encontra o caminho de menor custo entre uma origem e um destino.

O grafo é propositalmente **desconexo**: o vértice `Deposito Isolado` não possui ligação com o restante da malha. Isso permite demonstrar o tratamento correto do caso em que não existe caminho entre dois pontos, retornando um erro claro em vez de um resultado inválido.

### Módulo 2: Algoritmos Ambiciosos (Interval Scheduling)

**Local:** `src/greedy/`

Dado um conjunto de entregas, cada uma com horário de início e fim, o objetivo é **maximizar a quantidade de entregas realizadas sem conflito de horário** por um único veículo.

A solução aplica a heurística gulosa **Earliest Finish Time First**: as tarefas são ordenadas pelo horário de término e, percorrendo essa ordem, cada tarefa é aceita se começar depois (ou no exato momento) que a última tarefa aceita terminou. Escolher sempre a tarefa que termina primeiro deixa o maior intervalo livre possível para as demais, o que garante a solução ótima. A ordenação domina o custo, resultando em $O(N \log N)$.

No frontend, os horários são informados no formato `HH:MM` e convertidos para minutos desde a meia-noite antes do envio à API.

### Módulo 3: Dividir e Conquistar (Closest Pair of Points)

**Local:** `src/divide_and_conquer/`

O problema consiste em encontrar, entre os pontos de entrega dispostos em um plano 2D, **o par geograficamente mais próximo**, informação útil para agrupar entregas.

A abordagem ingênua compara todos os pares em $O(N^2)$. A solução por Dividir e Conquistar:

1. Ordena os pontos pela coordenada $x$ e divide o conjunto ao meio.
2. Resolve recursivamente cada metade, obtendo a menor distância $\delta$.
3. Analisa a **faixa central** de largura $2\delta$ em torno da linha divisória, com os pontos ordenados por $y$. Por argumento geométrico, cada ponto da faixa precisa ser comparado com **no máximo 7 vizinhos** seguintes.

Como a combinação é linear, a recorrência $T(N) = 2T(N/2) + O(N)$ leva a uma complexidade total de $O(N \log N)$.

### Módulo 4: Programação Dinâmica (Mochila 0/1)

**Local:** `src/dynamic_programming/`

#### O problema

O veículo de entregas possui uma **capacidade máxima de peso $W$**. Existem $N$ pacotes disponíveis, cada um com um peso inteiro $w_i$ e um valor de frete $v_i$. Cada pacote é **indivisível**: ou é carregado inteiro, ou fica no depósito. O objetivo é escolher o subconjunto de pacotes que **maximiza o valor total do frete** sem ultrapassar a capacidade $W$.

Esse é o clássico **Problema da Mochila 0/1 (0/1 Knapsack)**.

#### Relação de recorrência

Seja $OPT(i, w)$ o maior valor de frete possível usando apenas os $i$ primeiros pacotes com capacidade disponível $w$. Para o pacote $i$ existem apenas duas decisões: deixá-lo de fora ou carregá-lo (quando couber).

$$OPT(i, w) = \begin{cases} 0 & \text{se } i = 0 \\ OPT(i - 1, w) & \text{se } w_i > w \\ \max\big(OPT(i - 1, w),\ v_i + OPT(i - 1, w - w_i)\big) & \text{caso contrário} \end{cases}$$

A resposta final é $OPT(N, W)$.

O problema apresenta as duas propriedades que justificam a Programação Dinâmica:

- **Subestrutura ótima:** a solução ótima para $(i, w)$ é construída a partir de soluções ótimas de subproblemas menores.
- **Sobreposição de subproblemas:** uma recursão ingênua recalcularia os mesmos pares $(i, w)$ um número exponencial de vezes, gerando custo $O(2^N)$.

#### Implementação bottom-up

A implementação em `knapsack.cpp` preenche uma **tabela DP 2D** de dimensões $(N + 1) \times (W + 1)$ de forma **bottom-up**, linha por linha. A linha 0 e a coluna 0 representam os casos base (nenhum pacote ou nenhuma capacidade), com valor zero. Cada célula é calculada em tempo constante consultando apenas a linha anterior, de modo que nenhum subproblema é resolvido mais de uma vez.

#### Por que a abordagem gulosa falha

Uma estratégia gulosa natural seria ordenar os pacotes pela razão valor/peso e carregar os mais "rentáveis" primeiro. Essa estratégia é ótima para a **Mochila Fracionária**, em que é permitido levar uma fração de um item, mas **falha quando os itens são indivisíveis**. Considere $W = 50$:

| Pacote | Peso | Valor | Valor/Peso |
| :---: | :---: | :---: | :---: |
| A | 10 | 60 | 6,0 |
| B | 20 | 100 | 5,0 |
| C | 30 | 120 | 4,0 |

- **Guloso por razão:** carrega A e B (peso 30, valor **160**). O pacote C não cabe nos 20 kg restantes e essa capacidade é desperdiçada.
- **Programação Dinâmica:** carrega B e C (peso 50, valor **220**), que é a solução ótima.

A decisão gulosa é tomada localmente e nunca é revista. Já a Programação Dinâmica avalia, para cada capacidade intermediária, as duas alternativas (incluir ou não o pacote) e mantém sempre a melhor, garantindo o ótimo global.

#### Backtracking para reconstrução da solução

A tabela DP informa apenas o **valor** ótimo. Para descobrir **quais pacotes** foram escolhidos, o algoritmo percorre a tabela de trás para frente, partindo da célula $(N, W)$:

1. Se $OPT(i, w) \neq OPT(i - 1, w)$, o pacote $i$ foi necessariamente incluído na solução ótima. Ele é marcado como selecionado e a capacidade é reduzida: $w \leftarrow w - w_i$.
2. Caso contrário, o pacote $i$ foi deixado de fora e a capacidade permanece a mesma.
3. O processo continua com $i - 1$ até chegar a $i = 0$.

Ao final, o sistema separa os pacotes em **selecionados** e **rejeitados** e calcula o peso e o valor totais da carga.

#### Complexidade

- **Tempo:** $O(N \cdot W)$, pois cada uma das $(N + 1) \times (W + 1)$ células é preenchida em $O(1)$. O backtracking acrescenta apenas $O(N)$.
- **Espaço:** $O(N \cdot W)$ para armazenar a tabela completa, necessária para a reconstrução dos itens selecionados.

Vale destacar que essa complexidade é **pseudo-polinomial**: ela é polinomial no valor numérico de $W$, mas não no tamanho da sua representação em bits. Para as capacidades realistas de um veículo de entregas, o desempenho é plenamente adequado.

#### Integração com o sistema

| Camada | Uso |
| :--- | :--- |
| CLI | `urban_router --knapsack` (capacidade 50 e 6 pacotes padrão do DF) |
| CLI | `urban_router --knapsack <capacidade>` (capacidade customizada) |
| CLI | `urban_router --knapsack <capacidade> <id> <destino> <peso> <valor> ...` (itens customizados) |
| API | `GET /api/knapsack?capacity=<n>` e `POST /api/knapsack` com `{ "capacity": n, "items": [...] }` |
| Frontend | Aba **Carga**, com cadastro de pacotes, barra de ocupação do veículo e listas de pacotes selecionados e rejeitados |

Exemplo de resposta da API:

```json
{
  "status": "success",
  "capacity": 50,
  "total_weight": 45,
  "total_value": 225,
  "selected": [
    { "id": "C1", "destination": "Asa Norte", "weight": 10, "value": 60 },
    { "id": "C2", "destination": "Asa Sul", "weight": 20, "value": 100 },
    { "id": "C4", "destination": "Sudoeste", "weight": 15, "value": 65 }
  ],
  "rejected": [
    { "id": "C3", "destination": "Taguatinga", "weight": 30, "value": 120 },
    { "id": "C5", "destination": "Lago Sul", "weight": 25, "value": 90 },
    { "id": "C6", "destination": "Ceilandia", "weight": 40, "value": 150 }
  ]
}
```

---

## Como Executar Localmente

### Pré-requisitos

- **CMake** 3.10 ou superior
- **Compilador C++** com suporte a C++17 (GCC, Clang ou MSVC)
- **Node.js** (versão 18 ou superior recomendada)
- **npm**

Todos os comandos abaixo partem da **raiz do repositório**.

### Passo 1: Compilar o Core em C++

```bash
cmake -S UrbanRoutingDelivery -B UrbanRoutingDelivery/build
cmake --build UrbanRoutingDelivery/build
```

O executável será gerado em `UrbanRoutingDelivery/build/urban_router`. Para testá-lo diretamente:

```bash
./UrbanRoutingDelivery/build/urban_router --knapsack
```

### Passo 2: Rodar a API

Em um novo terminal:

```bash
cd UrbanRoutingDelivery/api
npm install
npm start
```

A API ficará disponível em `http://localhost:3000`. É importante iniciá-la de dentro da pasta `api/`, pois ela localiza o binário pelo caminho relativo `../build/urban_router`.

### Passo 3: Rodar o Frontend

Em outro terminal:

```bash
cd UrbanRoutingDelivery/frontend
npm install
npm run dev
```

Acesse `http://localhost:5173` no navegador e utilize as abas **Rotas**, **Agenda**, **Agrupar** e **Carga**.