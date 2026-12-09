# Feature Specification: Lista de presentes editável pelo painel dos noivos

**Feature Branch**: `011-presentes-no-painel`

**Created**: 2026-12-09

**Status**: Implementada (2026-12-09)

**Input**: User description: "Gerenciar a lista de presentes pelo painel dos noivos (/noivos). Hoje os presentes (nome, categoria, valor, foto, cotas, destaques da home) ficam fixos no código e só mudam com commit. Os noivos querem, pelo celular, numa seção de /noivos: adicionar um presente novo, alterar nome, valor, categoria, foto e divisão em cotas de um existente, e remover (ou tirar da lista) um presente. Também escolher os destaques da página inicial se for simples. Presentes já pagos não podem ser apagados nem ter valor/cota mudados de forma que quebre o que já foi pago; o preço continua decidido só no servidor; a lista atual precisa ir para o banco sem perder os ids. Foto: subir do celular."

## Contexto

Hoje cada mudança na lista (preço novo, foto trocada, item que entra ou sai) depende de alguém
editar o código e publicar. Os próprios noivos já deixaram pendências desse tipo
(`PENDENCIAS.md`: preço e foto do jogo de panelas, fotos do liquidificador e do ferro, sofá e
mesa em cotas). Com a lista aberta desde 29/11/2026 e o casamento em 23/01/2027, eles precisam
ajustar sozinhos, pelo celular, a qualquer hora.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver e editar um presente existente (Priority: P1)

Na aba "Presentes" de `/noivos`, os noivos veem a lista completa (por categoria, com foto,
nome, valor, cotas e situação: livre, com cotas pagas, presenteado, fora da lista). Tocam num
item e alteram nome, valor, categoria e foto; ao salvar, o site público já mostra a mudança.

**Why this priority**: é o caso mais frequente (preço revisto, foto melhor, nome corrigido) e
já resolve as pendências atuais sem passar pelo código.

**Independent Test**: entrar em `/noivos`, mudar o preço e a foto do liquidificador, abrir
`/presentes` e a página do item e ver o preço e a foto novos; pagar pelo Pix/cartão cobra o
preço novo.

**Acceptance Scenarios**:

1. **Given** um presente sem nenhum pagamento, **When** os noivos mudam o valor de R$ 180 para R$ 200 e salvam, **Then** a lista pública, a página do item e o valor cobrado passam a ser R$ 200.
2. **Given** um presente qualquer, **When** os noivos sobem uma foto tirada no celular, **Then** a foto aparece reduzida e nítida na lista e na página do item, sem o noivo precisar redimensionar nada.
3. **Given** um presente já presenteado, **When** os noivos abrem a edição, **Then** podem trocar nome, categoria e foto, mas o valor aparece travado com o motivo ("já foi pago").
4. **Given** os noivos deixam o nome vazio ou o valor menor que R$ 1, **When** tentam salvar, **Then** o servidor recusa com uma mensagem clara e nada muda.

---

### User Story 2 - Adicionar um presente novo (Priority: P1)

Os noivos tocam "Novo presente", preenchem nome, categoria, valor e (opcional) foto, e o item
entra na lista pública na categoria escolhida.

**Why this priority**: junto com a edição, é o que os noivos pediram; sem isso, itens como o
jogo de panelas continuam dependendo do código.

**Independent Test**: criar "Jogo de panelas antiaderente", R$ 450, Cozinha, com foto; ver o
item em `/presentes`, abrir a página dele e chegar até o Pix com R$ 450.

**Acceptance Scenarios**:

1. **Given** os noivos logados, **When** criam um presente com nome, categoria e valor, **Then** ele aparece em `/presentes` na categoria certa e tem página própria que aceita pagamento.
2. **Given** um presente novo sem foto, **When** aparece na lista, **Then** mostra a estampa padrão (como os itens sem foto hoje).
3. **Given** já existe um presente com o mesmo nome, **When** os noivos criam outro, **Then** o novo ganha um identificador próprio e os dois convivem sem confusão de pagamentos.

---

### User Story 3 - Tirar um presente da lista ou apagar (Priority: P1)

Os noivos tiram da lista um item que não querem mais. Se ninguém pagou nada por ele, podem
apagar de vez; se já há pagamento (inclusive Pix "Já paguei" esperando conferência), o item só
pode ser **escondido**: some do site público, mas continua no painel e nos presentes recebidos.

**Why this priority**: sem isso a lista não se corrige; e é onde mora o risco de quebrar
registro de dinheiro recebido.

**Independent Test**: esconder um item sem pagamento e ver que sumiu de `/presentes`, da home e
que a página dele não aceita pagamento; tentar apagar um item com cota paga e ver a recusa.

**Acceptance Scenarios**:

1. **Given** um presente sem nenhum pagamento, **When** os noivos tocam "Apagar" e confirmam, **Then** ele some do painel e do site.
2. **Given** um presente com pagamento confirmado ou Pix informado, **When** os noivos tentam apagar, **Then** o sistema oferece só "Tirar da lista" e explica por quê.
3. **Given** um presente fora da lista, **When** um convidado abre o link antigo da página dele, **Then** vê que o presente não está mais disponível (com caminho de volta para a lista) e não consegue pagar.
4. **Given** um presente fora da lista, **When** os noivos tocam "Voltar para a lista", **Then** ele reaparece no site como estava.
5. **Given** um presente escondido que tinha pagamento, **When** os noivos olham "Presentes recebidos", **Then** o pagamento continua lá com o nome do presente.

---

### User Story 4 - Dividir um presente em cotas (Priority: P2)

Os noivos escolhem dividir um item caro em cotas (ex.: sofá R$ 3.000 em 6 cotas de R$ 500),
mudam o valor da cota ou voltam o item a inteiro, dentro das regras que protegem o que já foi
pago.

**Why this priority**: as cotas já existem (specs/010) e os noivos querem pôr sofá e mesa nelas;
mas a mudança é menos frequente que editar ou criar.

**Independent Test**: criar o sofá em cotas, pagar 1 cota no Pix de teste, tentar mudar o valor
da cota (recusado) e aumentar o total para R$ 3.500 (aceito: 7 cotas, 1 paga).

**Acceptance Scenarios**:

1. **Given** um presente sem pagamento, **When** os noivos ligam "Dividir em cotas" e informam o valor da cota, **Then** o total precisa ser múltiplo da cota e o site passa a mostrar "R$ X a cota · faltam N de M".
2. **Given** um item com cotas já pagas, **When** os noivos tentam mudar o valor da cota ou desligar as cotas, **Then** o servidor recusa e explica.
3. **Given** um item com 3 cotas pagas de 8, **When** os noivos mudam o total para um valor menor que o já pago (ex.: 2 cotas), **Then** o servidor recusa; **When** mudam para outro múltiplo da cota maior ou igual ao pago, **Then** aceita.

---

### User Story 5 - Escolher os destaques da página inicial (Priority: P3)

Os noivos marcam quais presentes aparecem em destaque na home (o ideal é 4 ou 6) e em que
ordem. O que for presenteado continua saindo do destaque automaticamente, como hoje.

**Why this priority**: é "se for simples"; a regra automática atual já evita buraco na home.

**Independent Test**: marcar 4 itens como destaque, mudar a ordem, abrir a home e ver os 4 na
ordem escolhida.

**Acceptance Scenarios**:

1. **Given** os noivos marcam um item como destaque, **When** abrem a home, **Then** ele aparece na seção de presentes, na posição escolhida.
2. **Given** um destaque é presenteado ou tirado da lista, **When** a home é aberta, **Then** ele dá lugar ao presente livre mais em conta (sem cota), como hoje.

---

### Edge Cases

- Convidado com a página de um item aberta enquanto os noivos mudam o preço: o pagamento usa o preço do servidor na hora do pedido; se mudou, o convidado vê o valor novo antes de pagar (nunca paga um valor diferente do que viu na confirmação).
- Convidado pagando um item no exato momento em que os noivos o tiram da lista: o pedido feito depois da retirada é recusado; o que já foi para o checkout segue e aparece em "Recebidos".
- Pagamento antigo cujo presente foi apagado: não acontece, porque apagar só é permitido sem nenhum pagamento (de nenhum status que conte como pago ou informado).
- Foto muito grande (ex.: 12 MB do iPhone, HEIC) ou arquivo que não é imagem: a foto é reduzida antes de guardar; formato não aceito é recusado com mensagem clara.
- Dois noivos editando o mesmo item em celulares diferentes: vale a última gravação; nada de dinheiro depende disso.
- Valor com centavos (R$ 49,90): aceito; aparece como hoje ("R$ 49,90").
- Categoria: só as categorias existentes (Cozinha … Mimos e vales). Criar categoria nova fica fora do escopo.
- Lista fechada (`presentesAbertos` falso): os noivos continuam podendo editar; o site público segue mostrando "em breve".
- Banco fora do ar: o site público não pode ficar com a seção de presentes quebrada; mostra uma mensagem amigável em vez de erro.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A lista de presentes (nome, categoria, valor, foto, cota, se está na lista, destaque e ordem) MUST passar a ser guardada no banco, e o site público MUST lê-la de lá.
- **FR-002**: Todos os presentes atuais (58 na lista hoje, mais o jogo de panelas, que ainda está sem preço e entra como "fora da lista") MUST ser migrados uma única vez para o banco **com os mesmos ids**, para que todos os pagamentos já registrados continuem apontando para o presente certo. As cotas atuais (geladeira R$ 500, fogão R$ 400) e os destaques atuais MUST vir junto.
- **FR-003**: A aba "Presentes" de `/noivos` MUST mostrar a lista completa por categoria, com foto, nome, valor, cotas (pagas/total) e situação (na lista, presenteado, fora da lista), e manter abaixo os "Presentes recebidos" que já existem.
- **FR-004**: Os noivos MUST poder criar um presente com nome (obrigatório, até 120 caracteres), categoria (uma das existentes), valor (≥ R$ 1, até R$ 50.000) e foto opcional.
- **FR-005**: O identificador de um presente novo MUST ser gerado pelo sistema a partir do nome (legível na URL), único, e MUST nunca mudar depois, mesmo que o nome mude.
- **FR-006**: Os noivos MUST poder editar nome, categoria e foto de qualquer presente, a qualquer momento.
- **FR-007**: O valor de um presente MUST poder ser editado só enquanto isso não quebra o que já foi pago: item inteiro com pagamento (pago, Pix informado ou recebido) → valor travado; item em cotas → o novo total MUST ser múltiplo da cota e ≥ ao que já foi pago.
- **FR-008**: Os noivos MUST poder ligar cotas (informando o valor da cota) num item sem pagamento, mudar o valor da cota ou desligar as cotas só enquanto nenhuma cota foi paga ou informada.
- **FR-009**: Os noivos MUST poder tirar um presente da lista e devolvê-lo à lista. Fora da lista, o item não aparece em `/presentes` nem na home, e a página dele não aceita pagamento novo (o servidor recusa).
- **FR-010**: Os noivos MUST poder apagar de vez apenas presentes sem nenhum pagamento registrado (de qualquer status que não seja abandono); para os outros, só "tirar da lista". Apagar pede confirmação.
- **FR-011**: Os noivos MUST poder subir uma foto do celular (câmera ou galeria). A foto MUST ficar reduzida a cerca de 1200px de largura e em formato leve antes de ser servida, e MUST aparecer pública na lista e na página do item. Trocar a foto descarta a anterior.
- **FR-012**: Toda gravação dos noivos (criar, editar, cotas, tirar/voltar, apagar, foto, destaques) MUST exigir a sessão dos noivos e ser validada no servidor; o convidado não tem nenhum caminho para alterar a lista.
- **FR-013**: O valor cobrado de um convidado MUST continuar vindo só do servidor, lido da lista no momento do pedido.
- **FR-014**: Depois de qualquer mudança dos noivos, o site público MUST refletir a lista nova em no máximo alguns segundos, sem nova publicação do site.
- **FR-015**: Os noivos MUST poder marcar e desmarcar presentes como destaque da home e definir a ordem deles; a regra de reposição atual (destaque dado ou fora da lista é trocado pelo presente livre mais em conta, sem cota) MUST continuar.
- **FR-016**: ~~Reordenar os presentes dentro de uma categoria.~~ Retirado na implementação: o site público já ordena sozinho ("ordem sugerida", alternando caro, barato e vale, ou por preço), então a ordem manual não aparecia para o convidado.
- **FR-017**: Toda a seção MUST funcionar bem num celular de 375–390px: alvos de toque ≥ 44px, campos com fonte de 16px, valor digitado em reais.
- **FR-018**: A "Pix ou cota lua de mel" (valor livre) continua como hoje, fora desta lista editável.

### Key Entities

- **Presente**: item da lista. Tem id (fixo, legível), nome, categoria, valor total, valor da cota (opcional), foto (opcional), se está na lista, se é destaque e posição de destaque, posição na categoria, quando foi criado e alterado. Situação derivada dos pagamentos: livre, com cotas pagas, presenteado.
- **Pagamento** (já existe): continua apontando para o presente pelo id; é ele que decide se o item pode ser apagado ou ter valor/cota alterados.
- **Foto do presente**: imagem enviada pelos noivos, já reduzida, com endereço público; pertence a um presente. As fotos atuais do repositório continuam válidas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Os noivos conseguem criar um presente com foto, do celular, em menos de 2 minutos, sem ajuda.
- **SC-002**: Uma mudança feita no painel aparece para o convidado em até 10 segundos.
- **SC-003**: 100% dos pagamentos existentes continuam ligados ao presente certo depois da migração (o total recebido em "Presentes recebidos" é o mesmo antes e depois).
- **SC-004**: Nenhuma combinação de ações no painel consegue apagar um presente com pagamento ou deixar um item em cotas com total menor que o já pago (verificado tentando cada caso).
- **SC-005**: Depois da entrega, nenhuma pendência de presente em `PENDENCIAS.md` precisa de commit para ser resolvida.
- **SC-006**: A lista pública e a página de um presente carregam no celular tão rápido quanto hoje (sem piora perceptível).

## Assumptions

- Só os noivos (a senha única de `/noivos`) editam; não há papéis nem histórico de alterações.
- Ordem das categorias e o conjunto de categorias seguem fixos no código; criar categoria nova fica fora do escopo.
- "Tirar da lista" é a forma padrão de remover; apagar de vez é só para erro de digitação/item que nunca recebeu nada.
- Fotos enviadas ficam num armazenamento de arquivos público ligado ao site (a definir no plano), não no repositório (que é público e não recebe uploads em produção). As fotos atuais em `public/presentes/` continuam servidas de onde estão.
- A redução da foto pode acontecer no próprio celular antes do envio, para o envio ser rápido em rede móvel; o servidor ainda confere tipo e tamanho.
- O texto do topo de "Mimos e vales", a lista aberta/fechada (`presentesAbertos`) e a cota livre continuam no código.
- Edição concorrente dos dois noivos é rara: última gravação vence.
- Depende do que já existe: sessão dos noivos (specs/006), pagamentos e situação das cotas (specs/008–010).
