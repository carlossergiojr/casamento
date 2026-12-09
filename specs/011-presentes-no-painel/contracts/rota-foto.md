# Contrato: `GET /presentes/foto/[id]/` (`app/presentes/foto/[id]/route.ts`)

- Público (a foto aparece no site). `id` = id do presente; `?v=<fotoId>` só para quebrar cache.
- 200: corpo = bytes de `fotos_presentes` apontada por `presentes.foto_id`; `Content-Type` = `tipo`;
  `Cache-Control: public, max-age=31536000, immutable`.
- 404: presente sem foto enviada (ou id inexistente). Sem corpo.
- Não confere `na_lista` (a foto de um item escondido não é segredo; os noivos a veem no painel).
- Atenção ao conflito com `/presentes/[id]/`: `foto` vira segmento estático dentro de `/presentes/`, que tem prioridade sobre o dinâmico; e "foto" fica reservado como id de presente (junto com "livre").
