import React, { useState } from 'react';
import { Plus, Trash2, Eye, Download, Copy, Home, Users, Briefcase, Images, Mail } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Label } from './ui/label';
import { toast } from '../hooks/use-toast';
import { colorPalettes, pageTemplates, sectionTemplates } from '../mock/mockData';
import PromptPreview from './PromptPreview';

const PromptBuilder = () => {
  const [projectName, setProjectName] = useState('');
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
  const [pages, setPages] = useState({
    home: { sections: [createEmptySection()] },
    about: { sections: [createEmptySection()] },
    services: { sections: [createEmptySection()] },
    gallery: { sections: [createEmptySection()] },
    contact: { sections: [createEmptySection()] }
  });
  const [showPreview, setShowPreview] = useState(false);

  function createEmptySection() {
    return {
      id: Date.now() + Math.random(),
      title: '',
      purpose: '',
      content: '',
      elements: '',
      images: '',
      interactions: ''
    };
  }

  const addSection = (pageId) => {
    setPages(prev => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        sections: [...prev[pageId].sections, createEmptySection()]
      }
    }));
  };

  const removeSection = (pageId, sectionId) => {
    setPages(prev => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        sections: prev[pageId].sections.filter(s => s.id !== sectionId)
      }
    }));
  };

  const updateSection = (pageId, sectionId, field, value) => {
    setPages(prev => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        sections: prev[pageId].sections.map(s => 
          s.id === sectionId ? { ...s, [field]: value } : s
        )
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
      colorPalette: colors,
      languages: languages.split(',').map(l => l.trim()),
      pages: selectedPages.map(pageId => ({
        name: pageTemplates.find(p => p.id === pageId)?.name,
        sections: pages[pageId].sections.filter(s => s.title)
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
    let md = `# ${data.projectName}\n\n`;
    md += `## Paleta de Colores\n`;
    md += `- Primary: ${data.colorPalette.primary}\n`;
    md += `- Secondary: ${data.colorPalette.secondary}\n`;
    md += `- Accent: ${data.colorPalette.accent}\n`;
    md += `- Background: ${data.colorPalette.background}\n`;
    md += `- Text: ${data.colorPalette.text}\n\n`;
    
    md += `## Idiomas\n${data.languages.join(', ')}\n\n`;
    
    md += `## Stack Tecnológico\n`;
    Object.entries(data.stack).forEach(([key, value]) => {
      md += `- ${key}: ${value}\n`;
    });
    md += `\n`;

    data.pages.forEach(page => {
      md += `## Página: ${page.name}\n\n`;
      page.sections.forEach((section, idx) => {
        md += `### Sección ${idx + 1}: ${section.title}\n`;
        md += `**Propósito:** ${section.purpose}\n\n`;
        md += `**Contenido:** ${section.content}\n\n`;
        md += `**Elementos:** ${section.elements}\n\n`;
        md += `**Imágenes sugeridas:** ${section.images}\n\n`;
        md += `**Interacciones:** ${section.interactions}\n\n`;
      });
    });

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
