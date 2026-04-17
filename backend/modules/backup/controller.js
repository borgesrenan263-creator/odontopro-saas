const archiver = require('archiver');
const fs = require('fs');
const path = require('path');

async function downloadBackup(req, res) {
  try {
    // Apenas admin pode baixar backup
    if (req.user.role !== 'admin') {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const zipFileName = `backup_odontopro_${timestamp}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFileName}"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.pipe(res);

    // Adicionar arquivos .db da pasta database
    const dbDir = path.join(__dirname, '../../database');
    if (fs.existsSync(dbDir)) {
      archive.directory(dbDir, 'database');
    }

    // Adicionar pasta uploads
    const uploadsDir = path.join(__dirname, '../../uploads');
    if (fs.existsSync(uploadsDir)) {
      archive.directory(uploadsDir, 'uploads');
    }

    // Adicionar um arquivo de metadados
    const metadata = {
      data: new Date().toISOString(),
      usuario: req.user.email,
      versao: '1.0'
    };
    archive.append(JSON.stringify(metadata, null, 2), { name: 'backup_info.json' });

    await archive.finalize();
  } catch (error) {
    console.error('Erro no backup:', error);
    if (!res.headersSent) {
      res.status(500).json({ erro: 'Erro ao gerar backup.' });
    }
  }
}

module.exports = { downloadBackup };
