# NEXO — Dashboard de Criptomoedas

Aplicação Angular desenvolvida como trabalho prático da disciplina de Programação Front-End (ADS - UniCesumar).

## 👥 Grupo

|  RA:        | Nome:                        |
|-------------|------------------------------|
| 25164877-2  | Leonardo Henrique da Silva   |
| 25178076-2  | Rafael de Oliveira Ferreira  |
| 25349592-2  | Thiago Pereira de Paula      |
| 25000009-2  | Leonardo Luca Lopes          |
| 25029143-2  | Luan Hauer Silva             |
| 24062217-2  | Eduardo C. Antunes Francisco |
| 24297616-2  | Bruno dos Santos Rodrigues   |

---

## 📋 Sobre o Projeto

NEXO é um dashboard de criptomoedas em tempo real com duas páginas funcionais:

**Página 1 — Mercado (`/market`)**  
Lista as 20 principais criptomoedas por capitalização de mercado com atualização automática a cada 60 segundos, busca por nome/símbolo e alternância entre USD e BRL. Dados fornecidos pela CoinGecko API.

**Página 2 — Simulador de Investimento**  
Implementada como um painel deslizante (drawer) que se abre sobre a página principal ao clicar em "Simular" em qualquer moeda. Trata-se de um componente Angular independente (`SimulatorPanelComponent`), com rota e estado próprios gerenciados via `SelectedCoinService`. O painel permite simular quanto valeria um investimento feito em datas passadas (1 semana, 1 mês, 3 meses, 6 meses ou 1 ano), exibindo valor atual, lucro/prejuízo e cenários Bull/Bear. A escolha por painel deslizante em vez de rota separada é intencional: mantém o contexto da moeda selecionada visível enquanto o usuário interage com o simulador.

---

## 🧱 Tecnologias

- Angular 18 (Standalone Components, Signals)
- TypeScript 5.5
- RxJS
- SCSS
- CoinGecko API (pública, sem chave)
- Karma + Jasmine (testes unitários)

---

## 🚀 Como rodar o projeto

### Pré-requisitos

- **Node.js 20 LTS** — [nodejs.org](https://nodejs.org) (baixe a versão 20.x LTS)
- **Angular CLI** instalado globalmente:

```bash
npm install -g @angular/cli@18
```

### Passo a passo

**1. Clone o repositório**
```bash
git clone https://github.com/Leohenrique95/Nexo-Mercado-Cripto.git
Salve especifícamente em compartimento local C:
cd nexo

**1.2 Problemas em não salvar em compartimento local**
Compartimento removível:
Velocidade de leitura/escrita muito lenta para o Node.js
O node_modules tem mais de 100 mil arquivos pequenos — em pendrive isso trava
Pode corromper arquivos durante o build
O Angular precisa de acesso rápido ao sistema de arquivos
Salvo em Nuvem:
Armazenamento em nuvem sincroniza arquivos em tempo real e isso bloqueia o acesso do Angular 
ao src/main.ts durante o build.
```

**2. Instale as dependências**
```bash
npm install
```

**3. Rode a aplicação**
```bash
ng serve --open
```

Acesse em: [http://localhost:4200](http://localhost:4200)

**4. Build de produção**
```bash
ng build
```

---

## 🧪 Testes

```bash
ng test
```

Testes cobrem `CryptoService` (chamadas HTTP) e `SelectedCoinService` (estado compartilhado).

---

## 📁 Estrutura
src/app/
├── core/services/
│   ├── crypto.service.ts           # CoinGecko API
│   └── selected-coin.service.ts    # Estado compartilhado entre páginas
├── shared/components/coin-card/    # Componente reutilizável
├── pages/
│   ├── market/                     # Página 1 — Mercado
│   └── simulator/                  # Página 2 — Simulador (painel deslizante)
└── app.component.ts

---

## ⚠️ Observações

- A API CoinGecko é gratuita e pública, sem necessidade de chave. Em caso de erro 429 (muitas requisições), aguarde 1 minuto e recarregue.
- A simulação usa dados históricos reais e **não constitui recomendação de investimento**.

---

