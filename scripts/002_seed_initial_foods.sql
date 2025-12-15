-- Inserir comidas iniciais para a ceia de Natal
INSERT INTO public.foods (name, category, description, serves_people) VALUES
  -- Entradas
  ('Salpicão', 'entrada', 'Salada fria com frango desfiado', 6),
  ('Salada de Maionese', 'entrada', 'Salada com batata, cenoura e maionese', 6),
  ('Salada Caesar', 'entrada', 'Salada com alface romana e molho caesar', 4),
  ('Torradas com Patê', 'entrada', 'Entrada leve com patês variados', 8),
  
  -- Pratos Principais
  ('Peru Assado', 'prato_principal', 'Peru assado tradicional de Natal', 10),
  ('Chester Assado', 'prato_principal', 'Chester temperado e assado', 8),
  ('Tender', 'prato_principal', 'Presunto suíno defumado', 10),
  ('Pernil', 'prato_principal', 'Pernil suíno assado', 12),
  ('Lombo Recheado', 'prato_principal', 'Lombo com recheio especial', 8),
  ('Bacalhau ao Forno', 'prato_principal', 'Bacalhau gratinado', 6),
  
  -- Acompanhamentos
  ('Arroz à Grega', 'acompanhamento', 'Arroz com legumes e passas', 8),
  ('Farofa', 'acompanhamento', 'Farofa temperada com bacon', 10),
  ('Purê de Batatas', 'acompanhamento', 'Purê cremoso tradicional', 8),
  ('Batatas Assadas', 'acompanhamento', 'Batatas temperadas no forno', 8),
  ('Arroz Branco', 'acompanhamento', 'Arroz branco soltinho', 10),
  ('Legumes Assados', 'acompanhamento', 'Mix de legumes no forno', 6),
  ('Grão de Bico Assado', 'acompanhamento', 'Grão de bico crocante temperado', 6),
  
  -- Sobremesas
  ('Rabanada', 'sobremesa', 'Rabanada tradicional de Natal', 8),
  ('Pavê', 'sobremesa', 'Pavê de chocolate', 10),
  ('Torta de Frutas', 'sobremesa', 'Torta com frutas da estação', 8),
  ('Pudim', 'sobremesa', 'Pudim de leite condensado', 8),
  ('Panettone', 'sobremesa', 'Panettone tradicional', 8),
  ('Torrone', 'sobremesa', 'Torrone de amendoim', 10),
  ('Mousse de Maracujá', 'sobremesa', 'Mousse refrescante', 8),
  ('Salada de Frutas', 'sobremesa', 'Frutas frescas da estação', 8),
  
  -- Bebidas
  ('Refrigerantes', 'bebida', 'Variedades de refrigerantes', 10),
  ('Sucos Naturais', 'bebida', 'Sucos de frutas frescos', 8),
  ('Vinho Tinto', 'bebida', 'Vinho tinto seco', 6),
  ('Vinho Branco', 'bebida', 'Vinho branco suave', 6),
  ('Cerveja', 'bebida', 'Cervejas variadas', 10),
  ('Espumante', 'bebida', 'Espumante para brinde', 8)
ON CONFLICT DO NOTHING;
