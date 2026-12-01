# DadosSUS — Plataforma Inteligente de Monitoramento Epidemiológico

## Sobre o projeto

O **DadosSUS** é uma plataforma de monitoramento epidemiológico desenvolvida para consultar, processar, armazenar e apresentar informações relacionadas a doenças de importância para a saúde pública brasileira.

O projeto utiliza dados abertos e serviços de consulta do Ministério da Saúde, combinando tecnologias de desenvolvimento web, processamento de dados e banco de dados para facilitar a visualização e a análise de informações epidemiológicas.

A plataforma contempla três doenças principais:

- COVID-19
- Chikungunya
- Mpox

O objetivo é transformar dados epidemiológicos em informações mais acessíveis, organizadas e úteis para o acompanhamento de indicadores de saúde.

## Objetivos

- Centralizar informações epidemiológicas de diferentes doenças.
- Consultar dados provenientes de fontes públicas de saúde.
- Processar arquivos de grandes dimensões por meio de scripts.
- Armazenar informações estruturadas em um banco de dados.
- Apresentar indicadores por meio de gráficos, tabelas e mapas.
- Facilitar a análise de casos, óbitos, distribuição geográfica e características epidemiológicas.

## Tecnologias utilizadas

### Frontend
- React
- JavaScript
- HTML5
- CSS3
- Vite
- Recharts
- React Simple Maps

### Backend
- Node.js
- Express
- JavaScript
- CORS
- dotenv

### Banco de dados
- Supabase
- PostgreSQL

### Processamento de dados
- csv-parser
- Scripts de importação e análise desenvolvidos em Node.js

### Versionamento e hospedagem
- Git
- GitHub

## Arquitetura do projeto

O sistema é dividido em três partes principais:

**1. Frontend**

Desenvolvido em React, é responsável pela interface da plataforma, apresentação dos indicadores, gráficos, mapas e interação com o usuário.

**2. Backend**

Desenvolvido com Node.js e Express, realiza a comunicação com o banco de dados, disponibiliza endpoints para o frontend e executa operações de processamento e análise de dados.

**3. Banco de dados**

Utiliza Supabase com PostgreSQL para armazenar informações epidemiológicas estruturadas e permitir consultas por meio do backend.

## Doenças monitoradas

### COVID-19

O módulo de COVID-19 utiliza dados epidemiológicos provenientes de arquivos disponibilizados publicamente, além de consultas realizadas pelo backend.

Entre as informações trabalhadas estão:

- Casos confirmados.
- Óbitos.
- Taxas de incidência.
- Taxas de mortalidade.
- Dados por município e estado.
- Datas de registro.
- Indicadores epidemiológicos e populacionais.

### Chikungunya

O módulo de Chikungunya utiliza consultas disponibilizadas pelo Ministério da Saúde para obter informações epidemiológicas.

O backend disponibiliza consultas relacionadas a:

- Distribuição de casos por estado.
- Série temporal.
- Faixas etárias.
- Sintomas.
- Classificação e evolução dos casos.
- Distribuição por sexo.

As consultas podem utilizar parâmetros como ano e código IBGE do município.

### Mpox

O módulo de Mpox possui rotas próprias no backend para consultar e organizar informações epidemiológicas.

São disponibilizadas consultas relacionadas a:

- Distribuição por estado.
- Série temporal.
- Faixas etárias.
- Sintomas.

## Processamento e armazenamento de dados no Supabase

Um dos principais diferenciais técnicos do projeto é a utilização de scripts próprios para processar arquivos epidemiológicos e transferir seus dados para o banco de dados.

Essa etapa permite trabalhar com conjuntos de dados extensos sem depender exclusivamente de consultas realizadas diretamente pela interface.

### Importação dos dados de COVID-19

Foi utilizado o arquivo `caso_full.csv`, contendo aproximadamente **3,85 milhões de registros**, como fonte de dados para o processamento.

O procedimento foi desenvolvido em Node.js, utilizando a biblioteca `csv-parser` para realizar a leitura do arquivo.

O processo executado pelo script `backend/importar-covid.js` envolve:

1. Leitura do arquivo CSV.
2. Processamento dos registros individualmente.
3. Filtragem dos registros para considerar apenas informações referentes a municípios, utilizando o campo `place_type`.
4. Tratamento e conversão dos valores para os tipos de dados adequados.
5. Organização das informações conforme as colunas da tabela de destino.
6. Inserção dos registros no Supabase, utilizando comandos SQL parametrizados.
7. Envio dos dados em lotes para otimizar a operação.

A importação utiliza lotes de até 500 registros e considera a combinação entre código IBGE do município e data como identificador para evitar duplicações.

O banco de dados utiliza a tabela `covid19`, com campos destinados a informações como:

- Código IBGE do município.
- Nome do município.
- Unidade federativa.
- Data do registro.
- Semana epidemiológica.
- População estimada.
- Casos confirmados.
- Casos por 100 mil habitantes.
- Óbitos.
- Óbitos por 100 mil habitantes.
- Tipo de localidade.
- Informações sobre os registros e indicadores epidemiológicos.

O processo utiliza `ON CONFLICT (codigo_ibge, data) DO NOTHING`, evitando a inserção de registros duplicados para o mesmo município e data.

**Resultado:** foi realizada a integração entre o arquivo CSV, o processamento em Node.js e o banco de dados PostgreSQL do Supabase, com confirmação de inserção de registros na tabela `covid19`.

### Importação e análise de dados de Mpox

O projeto também conta com scripts específicos para processamento e análise de dados de Mpox, incluindo:

- `backend/mpox-analise.js`
- `backend/importar-bahia.js`
- `backend/importar-nordeste.js`

Esses scripts fazem parte da estrutura de processamento e organização dos dados utilizados pelo módulo de Mpox.

### Importância dessa integração

A integração entre arquivos externos, scripts de processamento e banco de dados permite:

- Automatizar a transferência de informações.
- Processar grandes volumes de registros.
- Padronizar os dados antes do armazenamento.
- Evitar duplicações.
- Facilitar consultas posteriores.
- Separar o processamento de dados da interface visual.

Essa arquitetura torna o projeto mais organizado e permite ampliar a quantidade de informações trabalhadas pela plataforma.

## Estrutura do projeto

A organização geral do projeto está dividida entre frontend e backend:

```text
DadosSUS/
│
├── backend/
│   ├── dados/
│   ├── rotas/
│   │   ├── chikungunya.js
│   │   └── mpox.js
│   │
│   ├── db.js
│   ├── server.js
│   ├── importar-covid.js
│   ├── mpox-analise.js
│   ├── importar-bahia.js
│   ├── importar-nordeste.js
│   └── package.json
│
├── src/
│   ├── components/
│   ├── data.js
│   ├── api.js
│   ├── App.jsx
│   └── ...
│
├── public/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

*Observação: a estrutura acima apresenta os principais arquivos e diretórios conhecidos do projeto. Outros componentes e arquivos auxiliares podem existir.*

## Como executar o projeto

### Pré-requisitos

- Node.js instalado.
- npm instalado.
- Acesso ao banco de dados Supabase.
- Git instalado.

### 1. Clonar o repositório

```bash
git clone https://github.com/F3lipin/DadosSUS.git
```

Entrar na pasta:

```bash
cd DadosSUS
```

### 2. Configurar o backend

Acessar a pasta:

```bash
cd backend
```

Instalar as dependências:

```bash
npm install
```

Configurar as variáveis de ambiente necessárias para a conexão com o Supabase, conforme a configuração utilizada em `db.js`.

Iniciar o servidor:

```bash
npm start
```

### 3. Configurar o frontend

Em outro terminal, acessar a pasta principal do projeto e instalar as dependências:

```bash
npm install
```

Iniciar a aplicação:

```bash
npm run dev
```

O Vite disponibilizará o endereço local para acessar a plataforma pelo navegador.

## Segurança

As credenciais de conexão com o Supabase devem permanecer em variáveis de ambiente.

Os arquivos `.env` e os arquivos de dados brutos de grandes dimensões não devem ser enviados ao GitHub.

O repositório deve conter os códigos-fonte necessários para compreender e executar o projeto, sem expor senhas, chaves privadas ou credenciais de acesso.

## Fontes de dados

O projeto utiliza dados e serviços públicos relacionados à saúde, com destaque para:

- Ministério da Saúde.
- Bases de dados epidemiológicos disponibilizadas publicamente.
- Arquivos CSV de dados epidemiológicos.
- Serviços de consulta utilizados pelos módulos de COVID-19, Chikungunya e Mpox.

## Considerações finais

O DadosSUS busca demonstrar como tecnologias de desenvolvimento web, bancos de dados relacionais e processamento automatizado podem ser utilizados em conjunto para organizar e apresentar informações epidemiológicas.

Além da construção de uma interface de monitoramento, o projeto envolve integração com fontes de dados, processamento de arquivos extensos, armazenamento no Supabase e desenvolvimento de uma API própria para disponibilizar informações ao frontend.

O resultado é uma plataforma que reúne diferentes etapas de um fluxo de dados: obtenção, processamento, armazenamento, consulta e visualização.

---

**Projeto acadêmico — Plataforma Inteligente de Monitoramento Epidemiológico com Dados Abertos do SUS.**
