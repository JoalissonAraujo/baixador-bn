# 📥 Baixador de Jornais — Biblioteca Nacional

Bookmarklet gratuito para facilitar a pesquisa histórica na Hemeroteca Digital Brasileira.

O **Baixador de Jornais** é uma ferramenta independente desenvolvida em JavaScript para facilitar a captura de páginas de jornais e periódicos disponibilizados no visualizador da Hemeroteca Digital da Biblioteca Nacional, permitindo reuni-las em documentos PDF diretamente no navegador.

O projeto nasceu de uma necessidade real: tornar mais prática a consulta e a organização de páginas de jornais históricos durante uma pesquisa acadêmica.

🔗 **[Acessar página de instalação](https://joalissonaraujo.github.io/baixador-bn/)**

---

## 🎯 O problema

A consulta de jornais históricos por meio de visualizadores digitais pode apresentar algumas dificuldades:

- Ausência de uma opção direta para exportar uma sequência de páginas em PDF.
- Necessidade de navegar manualmente entre páginas.
- Dificuldade para organizar e preservar páginas relevantes para uma pesquisa.
- Trabalho repetitivo ao consultar edições extensas.

O projeto busca simplificar esse processo, automatizando operações de navegação e captura disponíveis no visualizador.

---

## ✨ Funcionalidades

- **Instalação simplificada:** funciona como um favorito personalizado (bookmarklet), sem necessidade de instalar programas.
- **Captura em alta resolução:** utiliza a opção de tamanho original do visualizador, quando disponível.
- **Seleção de páginas:** permite escolher entre:
  - Captura a partir da página atual, com quantidade definida pelo usuário.
  - Captura de um intervalo específico.
  - Captura de todas as páginas da edição.
- **Nome personalizado:** permite definir o nome dos arquivos PDF.
- **Processamento em lotes:** divide edições extensas em arquivos de até 20 páginas para reduzir o consumo de memória.
- **Acompanhamento do progresso:** apresenta uma barra de progresso durante a operação.
- **Cancelamento:** permite interromper a captura e salvar as páginas já processadas.

---

## 🚀 Como instalar

### 1. Adicionar aos favoritos
1. Acesse a [página oficial de instalação do projeto](https://joalissonaraujo.github.io/baixador-bn/).
2. Caso a barra de favoritos não esteja visível, pressione **`Ctrl + Shift + B`**.
3. Arraste o botão **📥 Baixar Jornal em PDF** para a barra de favoritos.

### 2. Utilizar na Hemeroteca Digital
1. Acesse a Hemeroteca Digital da Biblioteca Nacional.
2. Abra o jornal ou periódico que deseja consultar.
3. Clique no bookmarklet instalado na barra de favoritos.
4. Defina o nome do arquivo e selecione as páginas desejadas.
5. Clique em **Iniciar Download**.
6. Acompanhe o processamento pelo painel exibido no navegador.

Os arquivos PDF são gerados localmente no navegador e salvos no computador do usuário.

---

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
| :--- | :--- |
| JavaScript (ES6+) | Lógica principal e automação |
| Async/Await | Controle das operações assíncronas |
| HTML5 Canvas | Processamento das imagens |
| jsPDF | Geração dos documentos PDF |
| GitHub Pages | Hospedagem da página de instalação e distribuição do script |

A biblioteca `jsPDF` é carregada sob demanda por meio de CDN.

---

## ⚖️ Uso responsável e direitos autorais

Este é um projeto independente, gratuito e desenvolvido com finalidade de apoio à pesquisa histórica, ao estudo e à organização pessoal de documentos digitalizados.

**Importante:**

- O projeto não pertence à Biblioteca Nacional e não possui vínculo institucional ou endosso oficial da instituição.
- A ferramenta não hospeda, comercializa ou mantém cópias dos jornais disponibilizados pela Hemeroteca.
- O conteúdo é obtido diretamente do visualizador utilizado pelo usuário.
- A disponibilidade de uma publicação na Hemeroteca não significa necessariamente que ela esteja em domínio público.
- O usuário é responsável por verificar as condições de utilização, os direitos autorais aplicáveis e as permissões necessárias antes de reproduzir ou compartilhar qualquer material.
- A geração de uma cópia para pesquisa pessoal não representa autorização automática para redistribuição pública.
- Ao utilizar informações, imagens ou trechos em trabalhos acadêmicos, recomenda-se citar a publicação, a data, a edição e a Hemeroteca Digital da Biblioteca Nacional.
- Utilize a ferramenta de maneira moderada, evitando requisições excessivas que possam prejudicar o funcionamento da plataforma.

A ferramenta não tem como finalidade contornar mecanismos de autenticação, restrições de acesso ou medidas de proteção de conteúdo.

---

## 🔒 Privacidade

O processamento e a geração dos documentos PDF são realizados no navegador do próprio usuário.

O projeto não mantém um repositório de jornais baixados nem possui infraestrutura própria para armazenar os documentos gerados.

A biblioteca externa utilizada na geração dos PDFs é carregada por CDN.

---

## 📌 Projeto independente

Desenvolvido por **Joalisson Duarte Araújo**, como iniciativa pessoal para solucionar dificuldades práticas encontradas durante pesquisas históricas.

A ferramenta é disponibilizada gratuitamente para contribuir com a organização e a consulta de periódicos digitalizados.

Repositório: [GitHub — Baixador de Jornais](https://github.com/JoalissonAraujo/baixador-bn)

---

*Projeto independente e não oficial. A Biblioteca Nacional e a Hemeroteca Digital são mencionadas exclusivamente para identificar a plataforma compatível com a ferramenta.*
