/**
 * Script para limpar todos os services ativos
 * Execute este script quando os services não pararem corretamente
 */

const { exec } = require('child_process');

console.log('🧹 Limpando todos os services ativos...');

// Lista de processos para parar
const processesToKill = [
  'node.exe',
  'expo.exe', 
  'metro.exe',
  'react-native.exe'
];

let killedCount = 0;

processesToKill.forEach(processName => {
  exec(`taskkill /f /im ${processName}`, (error, stdout, stderr) => {
    if (!error) {
      console.log(`✅ ${processName} parado com sucesso`);
      killedCount++;
    } else {
      console.log(`ℹ️ ${processName} não estava rodando`);
    }
  });
});

// Verificar portas em uso
setTimeout(() => {
  console.log('\n🔍 Verificando portas em uso...');
  
  const portsToCheck = [3000, 19000, 19001, 19002, 19006];
  
  portsToCheck.forEach(port => {
    exec(`netstat -ano | findstr :${port}`, (error, stdout, stderr) => {
      if (!error && stdout.trim()) {
        console.log(`⚠️ Porta ${port} ainda em uso:`);
        console.log(stdout);
      }
    });
  });
  
  console.log(`\n📊 Resumo: ${killedCount} processos parados`);
  console.log('✅ Limpeza concluída!');
}, 2000);
