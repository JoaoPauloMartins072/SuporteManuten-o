-- Query para obter todos os IDs válidos das tabelas principais
-- Execute esta query no banco de dados para obter IDs válidos para testes

-- 1. OrderService IDs válidos
SELECT 
    'OrderService' as Tabela,
    Id as ID,
    NumeroOrdemServico,
    CreatedAt
FROM OrderService 
WHERE Id IS NOT NULL 
ORDER BY Id DESC 
LIMIT 10;

-- 2. QuizReport IDs válidos  
SELECT 
    'QuizReport' as Tabela,
    Id as ID,
    Nome,
    CreatedAt
FROM QuizReport 
WHERE Id IS NOT NULL 
ORDER BY Id DESC 
LIMIT 10;

-- 3. QuizReportResponse IDs válidos
SELECT 
    'QuizReportResponse' as Tabela,
    Id as ID,
    OrderServiceId,
    QuizReportId,
    Observacao,
    CreatedAt
FROM QuizReportResponse 
WHERE Id IS NOT NULL 
ORDER BY Id DESC 
LIMIT 10;

-- 4. QuizResponse IDs válidos (se existir)
SELECT 
    'QuizResponse' as Tabela,
    Id as ID,
    OrderServiceId,
    QuizId,
    Response,
    CreatedAt
FROM QuizResponse 
WHERE Id IS NOT NULL 
ORDER BY Id DESC 
LIMIT 10;

-- 5. OrderServiceResponse IDs válidos (se existir)
SELECT 
    'OrderServiceResponse' as Tabela,
    Id as ID,
    NumeroOrdemServico,
    CreatedAt
FROM OrderServiceResponse 
WHERE Id IS NOT NULL 
ORDER BY Id DESC 
LIMIT 10;

-- 6. Resumo com contagem de registros por tabela
SELECT 
    'RESUMO' as Tipo,
    'OrderService' as Tabela,
    COUNT(*) as Total_Registros
FROM OrderService
UNION ALL
SELECT 
    'RESUMO' as Tipo,
    'QuizReport' as Tabela,
    COUNT(*) as Total_Registros
FROM QuizReport
UNION ALL
SELECT 
    'RESUMO' as Tipo,
    'QuizReportResponse' as Tabela,
    COUNT(*) as Total_Registros
FROM QuizReportResponse
UNION ALL
SELECT 
    'RESUMO' as Tipo,
    'QuizResponse' as Tabela,
    COUNT(*) as Total_Registros
FROM QuizResponse
UNION ALL
SELECT 
    'RESUMO' as Tipo,
    'OrderServiceResponse' as Tabela,
    COUNT(*) as Total_Registros
FROM OrderServiceResponse;
