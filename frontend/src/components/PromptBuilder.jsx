import React, { useState } from 'react';
import { Eye, Download, Copy, Home, Users, Briefcase, Images, Mail } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Label } from './ui/label';
import { toast } from '../hooks/use-toast';
import { colorPalettes } from '../mock/mockData';
import PromptPreview from './PromptPreview';
import HomePage from './HomePage';
import AboutPage from './AboutPage';
import ServicesPage from './ServicesPage';
import GalleryPage from './GalleryPage';
import ContactPage from './ContactPage';

const PromptBuilder = () => {
  const [projectName, setProjectName] = useState('');
  const [websiteType, setWebsiteType] = useState('');
  const [selectedPalette, setSelectedPalette] = useState(colorPalettes[0]);
  const [customColors, setCustomColors] = useState({
    primary: '#2563eb',
    secondary: '#7c3aed',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937'
  });
  const [useCustomColors, setUseCustomColors] = useState(false);
  const [languages, setLanguages] = useState('Español, Inglés');
  const [selectedPages, setSelectedPages] = useState(['home']);
  const [pageData, setPageData] = useState({
    home: {},
    about: {},
    services: {},
    gallery: {},
    contact: {}
  });
  const [showPreview, setShowPreview] = useState(false);

  const pageTemplates = [
    { id: 'home', name: 'Home', icon: Home },
    { id: 'about', name: 'About Us', icon: Users },
    { id: 'services', name: 'Services', icon: Briefcase },
    { id: 'gallery', name: 'Gallery', icon: Images },
    { id: 'contact', name: 'Contact', icon: Mail }
  ];

  const updatePageData = (pageId, sectionId, field, value) => {
    setPageData(prev => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        [sectionId]: {
          ...prev[pageId]?.[sectionId],
          [field]: value
        }
      }
    }));
  };

  const togglePage = (pageId) => {
    setSelectedPages(prev => 
      prev.includes(pageId) 
        ? prev.filter(p => p !== pageId)
        : [...prev, pageId]
    );
  };

  const generatePrompt = () => {
    const colors = useCustomColors ? customColors : selectedPalette.colors;
    
    return {
      projectName,
      websiteType,
      colorPalette: colors,
      languages: languages.split(',').map(l => l.trim()),
      pages: selectedPages.map(pageId => ({
        name: pageTemplates.find(p => p.id === pageId)?.name,
        data: pageData[pageId]
      })),
      stack: {
        css: 'Tailwind CSS (CDN)',
        animations: 'GSAP, AOS',
        carousel: 'Swiper.js',
        lightbox: 'GLightbox',
        smoothScroll: 'Lenis',
        icons: 'Font Awesome'
      }
    };
  };

  const downloadPrompt = (format) => {
    const data = generatePrompt();
    
    if (!projectName) {
      toast({
        title: 'Error',
        description: 'Por favor ingresa un nombre de proyecto',
        variant: 'destructive'
      });
      return;
    }

    let content = '';
    let filename = '';
    let mimeType = '';

    if (format === 'md') {
      content = generateMarkdown(data);
      filename = `${projectName.replace(/\s+/g, '-')}-prompt.md`;
      mimeType = 'text/markdown';
    } else if (format === 'json') {
      content = JSON.stringify(data, null, 2);
      filename = `${projectName.replace(/\s+/g, '-')}-prompt.json`;
      mimeType = 'application/json';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: 'Éxito',
      description: `Prompt descargado como ${filename}`
    });
  };

  const generateMarkdown = (data) => {
    let md = `# Prompt para Crear: ${data.projectName}\n\n`;
    md += `> Actúa como un **arquitecto de producto web premium** (diseñador UX/UI + redactor + front-end dev) capaz de entregar **código HTML/CSS/JS puro** listo para producción. **Vas a generar y entregarás todo en un único bloque organizado según el archivo html a utilizar con sus correspondientes css y js.**\n\n`;
    
    // FASE 1: Stack y CDNs
    md += `## FASE 1) Stack y CDNs\n\n`;
    md += `### Lista exacta de \`<link>\` / \`<script>\` a incluir:\n\n`;
    md += `- **Tailwind CSS** via CDN:\n`;
    md += `  \`\`\`html\n  <script src="https://cdn.tailwindcss.com"></script>\n  \`\`\`\n\n`;
    md += `- **GSAP** (animaciones):\n`;
    md += `  \`\`\`html\n  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>\n`;
    md += `  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>\n  \`\`\`\n\n`;
    md += `- **Swiper.js** (carrusel):\n`;
    md += `  \`\`\`html\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css">\n`;
    md += `  <script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>\n  \`\`\`\n\n`;
    md += `- **AOS** (Animate On Scroll):\n`;
    md += `  \`\`\`html\n  <link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">\n`;
    md += `  <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>\n  \`\`\`\n\n`;
    md += `- **GLightbox** (lightbox para galería):\n`;
    md += `  \`\`\`html\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/glightbox/dist/css/glightbox.min.css">\n`;
    md += `  <script src="https://cdn.jsdelivr.net/npm/glightbox/dist/js/glightbox.min.js"></script>\n  \`\`\`\n\n`;
    md += `- **Lenis** (smooth scroll):\n`;
    md += `  \`\`\`html\n  <script src="https://cdn.jsdelivr.net/gh/studio-freight/lenis@1.0.29/bundled/lenis.min.js"></script>\n  \`\`\`\n\n`;
    md += `- **Font Awesome** (iconos):\n`;
    md += `  \`\`\`html\n  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">\n  \`\`\`\n\n`;
    md += `### Meta Tags HEAD:\n`;
    md += `\`\`\`html\n<head>\n`;
    md += `  <meta charset="UTF-8">\n`;
    md += `  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n`;
    md += `  <meta name="description" content="Descripción del sitio">\n`;
    md += `  <meta property="og:title" content="${data.projectName}">\n`;
    md += `  <meta property="og:description" content="Descripción del sitio">\n`;
    md += `  <meta property="og:image" content="URL de imagen principal">\n`;
    md += `  <title>${data.projectName}</title>\n`;
    md += `</head>\n\`\`\`\n\n`;
    
    // FASE 2: Estructura de archivos
    md += `## FASE 2) Estructura de Archivos\n\n`;
    md += `\`\`\`\n`;
    md += `proyecto/\n`;
    md += `├── index.html\n`;
    if (data.pages.some(p => p.name === 'About Us')) md += `├── about.html\n`;
    if (data.pages.some(p => p.name === 'Services')) md += `├── services.html\n`;
    if (data.pages.some(p => p.name === 'Gallery')) md += `├── gallery.html\n`;
    if (data.pages.some(p => p.name === 'Contact')) md += `├── contact.html\n`;
    md += `├── assets/\n`;
    md += `│   ├── css/\n`;
    md += `│   │   └── custom.css\n`;
    md += `│   ├── js/\n`;
    md += `│   │   └── main.js\n`;
    md += `│   └── img/\n`;
    md += `│       └── (todas las imágenes)\n`;
    md += `\`\`\`\n\n`;
    
    // FASE 3: Paleta de Colores
    md += `## FASE 3) Paleta de Colores del Proyecto\n\n`;
    md += `Utilizar esta paleta en todo el sitio:\n\n`;
    md += `- **Primary:** ${data.colorPalette.primary}\n`;
    md += `- **Secondary:** ${data.colorPalette.secondary}\n`;
    md += `- **Accent:** ${data.colorPalette.accent}\n`;
    md += `- **Background:** ${data.colorPalette.background}\n`;
    md += `- **Text:** ${data.colorPalette.text}\n\n`;
    md += `### Configuración CSS:\n`;
    md += `\`\`\`css\n`;
    md += `:root {\n`;
    md += `  --color-primary: ${data.colorPalette.primary};\n`;
    md += `  --color-secondary: ${data.colorPalette.secondary};\n`;
    md += `  --color-accent: ${data.colorPalette.accent};\n`;
    md += `  --color-background: ${data.colorPalette.background};\n`;
    md += `  --color-text: ${data.colorPalette.text};\n`;
    md += `}\n\`\`\`\n\n`;
    
    // FASE 4: Idiomas
    md += `## FASE 4) Idiomas del Contenido\n\n`;
    md += `Todo el contenido debe estar disponible en: **${data.languages.join(', ')}**\n\n`;
    
    // FASE 5: PÁGINAS Y CONTENIDO
    md += `## FASE 5) PÁGINAS Y CONTENIDO DETALLADO\n\n`;
    
    data.pages.forEach(page => {
      md += `### ${page.name.toUpperCase()}\n\n`;
      
      if (page.name === 'Home') {
        md += `**Tipo:** Landing Page completa con 10 secciones\n\n`;
      } else {
        md += `**Tipo:** Página secundaria con 10 secciones específicas\n\n`;
      }
      
      let sectionNum = 1;
      Object.entries(page.data).forEach(([sectionId, fields]) => {
        if (Object.keys(fields).length > 0) {
          md += `#### Sección ${sectionNum}: ${sectionId.charAt(0).toUpperCase() + sectionId.slice(1)}\n\n`;
          
          Object.entries(fields).forEach(([field, value]) => {
            if (value) {
              const fieldName = field.replace(/([A-Z])/g, ' $1').replace(/([0-9])/g, ' $1').trim();
              md += `**${fieldName}:** ${value}\n\n`;
            }
          });
          
          md += `\n`;
          sectionNum++;
        }
      });
      
      md += `\n---\n\n`;
    });
    
    // FASE 6: Snippets de código
    md += `## FASE 6) Snippets de Código e Inicialización\n\n`;
    md += `### Header con Navegación Responsive\n\n`;
    md += `\`\`\`html\n`;
    md += `<header class="fixed w-full top-0 z-50 bg-white shadow-md">\n`;
    md += `  <nav class="container mx-auto px-4 py-4 flex justify-between items-center">\n`;
    md += `    <div class="text-2xl font-bold" style="color: ${data.colorPalette.primary}">${data.projectName}</div>\n`;
    md += `    <button id="menuToggle" class="md:hidden">\n`;
    md += `      <i class="fas fa-bars text-2xl"></i>\n`;
    md += `    </button>\n`;
    md += `    <ul id="menu" class="hidden md:flex gap-6">\n`;
    data.pages.forEach(page => {
      const fileName = page.name === 'Home' ? 'index.html' : page.name.toLowerCase().replace(/\\s+/g, '') + '.html';
      md += `      <li><a href="${fileName}" class="hover:opacity-70">${page.name}</a></li>\n`;
    });
    md += `    </ul>\n`;
    md += `  </nav>\n`;
    md += `</header>\n`;
    md += `\`\`\`\n\n`;
    
    md += `### Inicialización JavaScript\n\n`;
    md += `\`\`\`javascript\n`;
    md += `// AOS Init\n`;
    md += `AOS.init({\n`;
    md += `  duration: 1000,\n`;
    md += `  once: true\n`;
    md += `});\n\n`;
    md += `// Lenis Smooth Scroll\n`;
    md += `const lenis = new Lenis();\n`;
    md += `function raf(time) {\n`;
    md += `  lenis.raf(time);\n`;
    md += `  requestAnimationFrame(raf);\n`;
    md += `}\n`;
    md += `requestAnimationFrame(raf);\n\n`;
    md += `// Swiper Init\n`;
    md += `const swiper = new Swiper('.swiper', {\n`;
    md += `  loop: true,\n`;
    md += `  autoplay: { delay: 3000 },\n`;
    md += `  pagination: { el: '.swiper-pagination' }\n`;
    md += `});\n\n`;
    md += `// GLightbox Init\n`;
    md += `const lightbox = GLightbox();\n\n`;
    md += `// GSAP ScrollTrigger\n`;
    md += `gsap.registerPlugin(ScrollTrigger);\n`;
    md += `gsap.from('.fade-in', {\n`;
    md += `  opacity: 0,\n`;
    md += `  y: 50,\n`;
    md += `  scrollTrigger: {\n`;
    md += `    trigger: '.fade-in',\n`;
    md += `    start: 'top 80%'\n`;
    md += `  }\n`;
    md += `});\n`;
    md += `\`\`\`\n\n`;
    
    md += `### Formulario de Contacto con Validación\n\n`;
    md += `\`\`\`html\n`;
    md += `<form id="contactForm" class="space-y-4">\n`;
    md += `  <input type="text" name="name" placeholder="Nombre" required class="w-full p-3 border rounded">\n`;
    md += `  <input type="email" name="email" placeholder="Email" required class="w-full p-3 border rounded">\n`;
    md += `  <textarea name="message" placeholder="Mensaje" required class="w-full p-3 border rounded"></textarea>\n`;
    md += `  <button type="submit" class="px-6 py-3 rounded" style="background: ${data.colorPalette.primary}; color: white">Enviar</button>\n`;
    md += `</form>\n\n`;
    md += `<script>\n`;
    md += `document.getElementById('contactForm').addEventListener('submit', (e) => {\n`;
    md += `  e.preventDefault();\n`;
    md += `  // Aquí va la lógica de envío\n`;
    md += `  alert('Formulario enviado con éxito');\n`;
    md += `});\n`;
    md += `</script>\n`;
    md += `\`\`\`\n\n`;
    
    md += `---\n\n`;
    md += `## INSTRUCCIONES FINALES\n\n`;
    md += `1. Crear todas las páginas HTML con la estructura completa\n`;
    md += `2. Implementar todas las secciones con el contenido proporcionado\n`;
    md += `3. Usar las imágenes sugeridas (nombres de archivo proporcionados)\n`;
    md += `4. Aplicar la paleta de colores en todos los elementos\n`;
    md += `5. Implementar todas las animaciones e interacciones mencionadas\n`;
    md += `6. Asegurar que el sitio sea 100% responsivo\n`;
    md += `7. Incluir menú hamburguesa funcional en móvil\n`;
    md += `8. Optimizar para SEO con meta tags apropiados\n`;
    md += `9. Código limpio, semántico y comentado\n`;
    md += `10. Listo para producción\n\n`;

    return md;
  };

  const copyToClipboard = () => {
    const data = generatePrompt();
    const md = generateMarkdown(data);
    navigator.clipboard.writeText(md);
    toast({
      title: 'Copiado',
      description: 'Prompt copiado al portapapeles'
    });
  };

  const getPageIcon = (pageId) => {
    const icons = { home: Home, about: Users, services: Briefcase, gallery: Images, contact: Mail };
    const Icon = icons[pageId];
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Generador de Prompts Web</h1>
          <p className="text-slate-600">Crea prompts completos para desarrollar sitios web dinámicos y responsivos</p>
        </div>

        <div className="grid gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración del Proyecto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="projectName">Nombre del Proyecto</Label>
                <Input
                  id="projectName"
                  placeholder="Ej: Sitio Corporativo Tech Solutions"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="languages">Idiomas (separados por comas)</Label>
                <Input
                  id="languages"
                  placeholder="Español, Inglés"
                  value={languages}
                  onChange={(e) => setLanguages(e.target.value)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Paleta de Colores</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setUseCustomColors(!useCustomColors)}
                  >
                    {useCustomColors ? 'Usar Paletas' : 'Personalizar'}
                  </Button>
                </div>

                {useCustomColors ? (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {Object.keys(customColors).map(key => (
                      <div key={key}>
                        <Label className="text-xs capitalize">{key}</Label>
                        <Input
                          type="color"
                          value={customColors[key]}
                          onChange={(e) => setCustomColors(prev => ({ ...prev, [key]: e.target.value }))}
                          className="h-10"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {colorPalettes.map((palette, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedPalette(palette)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          selectedPalette.name === palette.name
                            ? 'border-slate-900 shadow-lg'
                            : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex gap-1 mb-2">
                          <div className="w-6 h-6 rounded" style={{ backgroundColor: palette.colors.primary }} />
                          <div className="w-6 h-6 rounded" style={{ backgroundColor: palette.colors.secondary }} />
                          <div className="w-6 h-6 rounded" style={{ backgroundColor: palette.colors.accent }} />
                        </div>
                        <p className="text-xs font-medium text-slate-900">{palette.name}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Páginas del Sitio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {pageTemplates.map(page => (
                  <Button
                    key={page.id}
                    variant={selectedPages.includes(page.id) ? 'default' : 'outline'}
                    onClick={() => togglePage(page.id)}
                    className="flex items-center gap-2"
                  >
                    {getPageIcon(page.id)}
                    {page.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="home" className="mb-6">
          <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${selectedPages.length}, 1fr)` }}>
            {selectedPages.map(pageId => {
              const page = pageTemplates.find(p => p.id === pageId);
              return (
                <TabsTrigger key={pageId} value={pageId} className="flex items-center gap-2">
                  {getPageIcon(pageId)}
                  {page?.name}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {selectedPages.map(pageId => (
            <TabsContent key={pageId} value={pageId}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Secciones de {pageTemplates.find(p => p.id === pageId)?.name}</CardTitle>
                  <Button onClick={() => addSection(pageId)} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Sección
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                  {pages[pageId].sections.map((section, idx) => (
                    <div key={section.id} className="p-4 border border-slate-200 rounded-lg bg-white space-y-3">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-slate-900">Sección {idx + 1}</h3>
                        {pages[pageId].sections.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeSection(pageId, section.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        )}
                      </div>

                      <div className="grid md:grid-cols-2 gap-3">
                        <div>
                          <Label>Título de la Sección</Label>
                          <Input
                            placeholder="Ej: Hero Principal"
                            value={section.title}
                            onChange={(e) => updateSection(pageId, section.id, 'title', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Propósito</Label>
                          <Input
                            placeholder="Ej: Captar atención del visitante"
                            value={section.purpose}
                            onChange={(e) => updateSection(pageId, section.id, 'purpose', e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Contenido de Texto</Label>
                        <Textarea
                          placeholder="Describe el contenido que irá en esta sección..."
                          value={section.content}
                          onChange={(e) => updateSection(pageId, section.id, 'content', e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div>
                        <Label>Elementos a Incluir</Label>
                        <Input
                          placeholder="Ej: Botón CTA, formulario, iconos, etc."
                          value={section.elements}
                          onChange={(e) => updateSection(pageId, section.id, 'elements', e.target.value)}
                        />
                      </div>

                      <div>
                        <Label>Imágenes Sugeridas (nombres de archivo)</Label>
                        <Input
                          placeholder="Ej: hero-bg.jpg, logo.png, feature1.jpg"
                          value={section.images}
                          onChange={(e) => updateSection(pageId, section.id, 'images', e.target.value)}
                        />
                        <p className="text-xs text-slate-500 mt-1">Separa múltiples imágenes con comas</p>
                      </div>

                      <div>
                        <Label>Microinteracciones</Label>
                        <Input
                          placeholder="Ej: Fade in on scroll, hover effects"
                          value={section.interactions}
                          onChange={(e) => updateSection(pageId, section.id, 'interactions', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        <div className="flex flex-wrap gap-3 justify-center">
          <Button onClick={() => setShowPreview(true)} variant="outline" size="lg">
            <Eye className="w-4 h-4 mr-2" />
            Vista Previa
          </Button>
          <Button onClick={() => downloadPrompt('md')} size="lg">
            <Download className="w-4 h-4 mr-2" />
            Descargar MD
          </Button>
          <Button onClick={() => downloadPrompt('json')} size="lg">
            <Download className="w-4 h-4 mr-2" />
            Descargar JSON
          </Button>
          <Button onClick={copyToClipboard} variant="outline" size="lg">
            <Copy className="w-4 h-4 mr-2" />
            Copiar
          </Button>
        </div>
      </div>

      {showPreview && (
        <PromptPreview
          data={generatePrompt()}
          onClose={() => setShowPreview(false)}
          generateMarkdown={generateMarkdown}
        />
      )}
    </div>
  );
};

export default PromptBuilder;
