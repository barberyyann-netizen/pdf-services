import express from 'express';
import puppeteer from 'puppeteer';
import cors from 'cors';

const app = express();

// Configuration CORS pour ton domaine
app.use(cors({
  origin: ['https://arcanes.be', 'http://localhost:5173', 'https://*.lovable.app'],
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));

// Route de santé pour vérifier que le service fonctionne
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Arcanes PDF Generator' });
});

// Route principale de génération PDF
app.post('/generate-pdf', async (req, res) => {
  console.log('📄 Demande de génération PDF reçue');
  
  try {
    const { html } = req.body;
    
    if (!html) {
      return res.status(400).json({ error: 'HTML manquant' });
    }
    
    console.log('🚀 Lancement de Puppeteer...');
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-software-rasterizer',
        '--disable-extensions'
      ],
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
    });
    
    const page = await browser.newPage();
    
    console.log('📝 Chargement du contenu HTML...');
    await page.setContent(html, { 
      waitUntil: 'networkidle0',
      timeout: 60000 
    });
    
    console.log('🖨️ Génération du PDF...');
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      preferCSSPageSize: true
    });
    
    await browser.close();
    console.log('✅ PDF généré avec succès');
    
    // Envoie le PDF directement
    res.contentType('application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=arcanes-analyse.pdf');
    res.send(pdf);
    
  } catch (error) {
    console.error('❌ Erreur génération PDF:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la génération du PDF',
      details: error.message 
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 PDF Service listening on port ${PORT}`);
});
```

**.gitignore**
```
node_modules/
.env
*.log
.DS_Store
