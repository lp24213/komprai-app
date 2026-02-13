-- Script SQL para atualizar TODOS os produtos e vendors com route_hash
-- Execute: npx wrangler d1 execute komprai-db --file=workers/migrate_route_hash.sql --env production

-- ATENÇÃO: Este script usa uma função JavaScript inline que não funciona em SQL puro
-- Precisamos fazer via API endpoint ou Worker

-- Para produtos sem route_hash, vamos usar um UPDATE com uma função determinística
-- Mas SQLite não tem essa função, então vamos fazer via Worker API

-- Este arquivo é apenas documentação. A migração será feita via endpoint /api/admin/migrate-route-hash

