import { useState, useRef, useEffect, useCallback } from "react";
import { useAllGuides, useCreateGuide, useUpdateGuide, useDeleteGuide, useToggleGuidePublish, Guide, GuideInsert } from "@/hooks/useGuides";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, BookOpen, FileText, CheckCircle, X, Image, Bold, Italic, Heading1, Heading2, Heading3, List, ListOrdered, Quote, Link as LinkIcon, ImagePlus, Save, Cloud, CloudOff } from "lucide-react";
import { ArrowLeft, ArrowRight, Clock, Calendar, ChevronLeft, Share2, Bookmark, User } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

const DRAFT_STORAGE_KEY = "guide_editor_draft";
const AUTO_SAVE_DELAY = 2000; // 2 seconds

interface DraftData {
  formData: GuideInsert;
  contentText: string;
  selectedGuideId: string | null;
  savedAt: string;
}

export const AdminGuidesManagement = () => {
  const { data: guides, isLoading } = useAllGuides();
  const createGuide = useCreateGuide();
  const updateGuide = useUpdateGuide();
  const deleteGuide = useDeleteGuide();
  const togglePublish = useToggleGuidePublish();

  const [isUploading, setIsUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState<Guide | null>(null);
  const [guideToDelete, setGuideToDelete] = useState<Guide | null>(null);

  const [formData, setFormData] = useState<GuideInsert>({
    title: "",
    excerpt: "",
    category: "",
    read_time: "5 min",
    image_url: "",
    content: [],
    language: "fr",
    slug: "",
    tags: [],
    meta_title: "",
    meta_description: "",
    is_published: false,
    display_order: 0,
  });

  const [contentText, setContentText] = useState("");
  const [isUploadingContentImage, setIsUploadingContentImage] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [draftStatus, setDraftStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentImageInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const publishedCount = guides?.filter(g => g.is_published).length || 0;
  const draftCount = guides?.filter(g => !g.is_published).length || 0;

  // Load draft from localStorage
  const loadDraft = useCallback((): DraftData | null => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading draft:', error);
    }
    return null;
  }, []);

  // Save draft to localStorage
  const saveDraft = useCallback((data: Omit<DraftData, 'savedAt'>) => {
    try {
      const draftData: DraftData = {
        ...data,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftData));
      setLastSavedAt(new Date());
      setDraftStatus('saved');
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  }, []);

  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setLastSavedAt(null);
      setDraftStatus('saved');
    } catch (error) {
      console.error('Error clearing draft:', error);
    }
  }, []);

  // Auto-save effect
  useEffect(() => {
    if (!dialogOpen) return;
    if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    if (!formData.title && !formData.excerpt && !contentText) return;

    setDraftStatus('unsaved');
    autoSaveTimeoutRef.current = setTimeout(() => {
      setDraftStatus('saving');
      saveDraft({
        formData,
        contentText,
        selectedGuideId: selectedGuide?.id || null,
      });
    }, AUTO_SAVE_DELAY);

    return () => {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    };
  }, [formData, contentText, dialogOpen, selectedGuide, saveDraft]);

  // Check for existing draft
  useEffect(() => {
    if (dialogOpen && !selectedGuide) {
      const draft = loadDraft();
      if (draft && !draft.selectedGuideId) {
        const savedDate = new Date(draft.savedAt);
        const timeDiff = Date.now() - savedDate.getTime();
        if (timeDiff / (1000 * 60 * 60) < 24) {
          toast.info("Brouillon récupéré");
          setFormData(draft.formData);
          setContentText(draft.contentText);
          setLastSavedAt(savedDate);
        }
      }
    }
  }, [dialogOpen, selectedGuide, loadDraft]);

  const [uploadStatus, setUploadStatus] = useState<string>("");

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadStatus(`📁 Fichier sélectionné: ${file.name} (${(file.size / 1024).toFixed(0)} Ko)`);

    // 1. Prévisualisation Base64 immédiate
    const reader = new FileReader();
    reader.onloadend = () => {
      setLocalPreview(reader.result as string);
      setUploadStatus(prev => prev + "\n✅ Aperçu local OK");
    };
    reader.readAsDataURL(file);
    
    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `guide-images/${fileName}`;
      
      setUploadStatus(prev => prev + `\n⏳ Envoi vers Supabase (bucket: guides, path: ${filePath})...`);
      
      const { error: uploadError, data: uploadData } = await supabase.storage.from('guides').upload(filePath, file);
      
      if (uploadError) {
        setUploadStatus(prev => prev + `\n❌ ERREUR UPLOAD: ${uploadError.message}`);
        throw uploadError;
      }

      setUploadStatus(prev => prev + `\n✅ Fichier envoyé avec succès`);

      // 2. Obtenir l'URL publique
      const { data: { publicUrl } } = supabase.storage.from('guides').getPublicUrl(filePath);
      
      setUploadStatus(prev => prev + `\n🔗 URL publique: ${publicUrl}`);

      // 3. Sauvegarder l'URL dans le formulaire
      setFormData(prev => {
        const updated = { ...prev, image_url: publicUrl };
        setUploadStatus(s => s + `\n💾 formData.image_url = ${updated.image_url}`);
        return updated;
      });
      
      toast.success("Photo uploadée et prête !");
    } catch (error: any) {
      console.error("Erreur complète upload:", error);
      setUploadStatus(prev => prev + `\n❌ ERREUR: ${error?.message || String(error)}`);
      toast.error(`Échec: ${error?.message || "Erreur inconnue"}`);
    } finally {
      setIsUploading(false);
    }
  };


  const wrapSelection = (before: string, after: string = before) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = contentText.substring(start, end);
    const newText = contentText.substring(0, start) + before + selectedText + after + contentText.substring(end);
    setContentText(newText);
    setTimeout(() => { textarea.focus(); }, 0);
  };

  const insertAtLineStart = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const textBefore = contentText.substring(0, start);
    const lineStart = textBefore.lastIndexOf('\n') + 1;
    const newText = contentText.substring(0, lineStart) + prefix + contentText.substring(lineStart);
    setContentText(newText);
    setTimeout(() => { textarea.focus(); }, 0);
  };

  const toolbarButtons = [
    { icon: Bold, label: "Gras", action: () => wrapSelection("**") },
    { icon: Italic, label: "Italique", action: () => wrapSelection("*") },
    { icon: Heading1, label: "Titre 1", action: () => insertAtLineStart("# ") },
    { icon: Heading2, label: "Titre 2", action: () => insertAtLineStart("## ") },
    { icon: Heading3, label: "Titre 3", action: () => insertAtLineStart("### ") },
    { icon: List, label: "Liste", action: () => insertAtLineStart("- ") },
    { icon: ListOrdered, label: "Liste numérotée", action: () => insertAtLineStart("1. ") },
    { icon: Quote, label: "Citation", action: () => insertAtLineStart("> ") },
    { icon: LinkIcon, label: "Lien", action: () => wrapSelection("[", "](url)") },
  ];

  const resetForm = () => {
    setFormData({
      title: "",
      excerpt: "",
      category: "",
      read_time: "5 min",
      image_url: "",
      content: [],
      language: "fr",
      slug: "",
      tags: [],
      meta_title: "",
      meta_description: "",
      is_published: false,
      display_order: 0,
    });
    setContentText("");
    setSelectedGuide(null);
    setLocalPreview(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (guide: Guide) => {
    setSelectedGuide(guide);
    setLocalPreview(null); // Reset preview for existing image
    setFormData({
      title: guide.title,
      excerpt: guide.excerpt,
      category: guide.category,
      read_time: guide.read_time,
      image_url: guide.image_url || "",
      content: guide.content,
      language: guide.language || "fr",
      slug: guide.slug || "",
      tags: guide.tags || [],
      meta_title: guide.meta_title || "",
      meta_description: guide.meta_description || "",
      is_published: guide.is_published,
      display_order: guide.display_order,
    });
    setContentText(guide.content.join("\n\n"));
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (isUploading) {
      toast.error("Veuillez attendre la fin du chargement de l'image");
      return;
    }

    const guideData: GuideInsert = {
      ...formData,
      content: [contentText.trim()],
      slug: formData.slug || formData.title.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '')
    };

    if (selectedGuide) {
      await updateGuide.mutateAsync({ id: selectedGuide.id, ...guideData });
    } else {
      await createGuide.mutateAsync(guideData);
    }
    
    clearDraft();
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = async () => {
    if (guideToDelete) {
      await deleteGuide.mutateAsync(guideToDelete.id);
      setDeleteDialogOpen(false);
      setGuideToDelete(null);
    }
  };

  const handleTogglePublish = async (guide: Guide) => {
    await togglePublish.mutateAsync({ id: guide.id, is_published: !guide.is_published });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{guides?.length || 0}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Publiés</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-green-600">{guides?.filter(g => g.is_published).length || 0}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Brouillons</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-orange-600">{guides?.filter(g => !g.is_published).length || 0}</div></CardContent></Card>
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Liste des guides</h3>
        <Button onClick={openCreateDialog}><Plus className="mr-2 h-4 w-4" />Nouveau guide</Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titre</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {guides?.map((guide) => (
              <TableRow key={guide.id}>
                <TableCell className="font-medium max-w-xs truncate">{guide.title}</TableCell>
                <TableCell><Badge variant="outline">{guide.category}</Badge></TableCell>
                <TableCell>
                  {guide.is_published ? (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="mr-1 h-3 w-3" />Publié</Badge>
                  ) : (
                    <Badge variant="secondary"><FileText className="mr-1 h-3 w-3" />Brouillon</Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{format(new Date(guide.created_at), "dd MMM yyyy", { locale: fr })}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleTogglePublish(guide)}>{guide.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(guide)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => { setGuideToDelete(guide); setDeleteDialogOpen(true); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>{selectedGuide ? "Modifier le guide" : "Créer un nouveau guide"}</DialogTitle>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {draftStatus === 'saving' && <><Loader2 className="h-3 w-3 animate-spin" /><span>Sauvegarde...</span></>}
                {draftStatus === 'saved' && lastSavedAt && <><Cloud className="h-3 w-3 text-green-500" /><span>Sauvegardé à {format(lastSavedAt, "HH:mm")}</span></>}
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
              <ScrollArea className="h-[calc(80vh-120px)] pr-4">
                <div className="space-y-4 py-2">
                  <div className="space-y-2"><Label htmlFor="title">Titre *</Label><Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="excerpt">Résumé *</Label><Textarea id="excerpt" value={formData.excerpt} onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })} rows={2} /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label htmlFor="category">Catégorie *</Label><Input id="category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} /></div>
                    <div className="space-y-2"><Label htmlFor="read_time">Temps de lecture</Label><Input id="read_time" value={formData.read_time} onChange={(e) => setFormData({ ...formData, read_time: e.target.value })} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 border-t pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="language">Langue *</Label>
                      <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.language} onChange={(e) => setFormData({ ...formData, language: e.target.value })}>
                        <option value="fr">Français</option><option value="en">English</option><option value="pt">Português</option>
                      </select>
                    </div>
                    <div className="space-y-2"><Label htmlFor="slug">Slug SEO *</Label><Input id="slug" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} /></div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tags">Tags</Label>
                    <Input id="tags" value={formData.tags?.join(", ")} onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) })} />
                  </div>
                  <div className="space-y-2 bg-muted/20 p-3 rounded-lg border border-dashed">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Optimisation Meta</Label>
                    <div className="space-y-2 pt-2"><Label htmlFor="meta_title" className="text-xs">Meta Title</Label><Input id="meta_title" value={formData.meta_title || ""} onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })} className="h-8 text-xs" /></div>
                    <div className="space-y-2"><Label htmlFor="meta_description" className="text-xs">Meta Description</Label><Textarea id="meta_description" value={formData.meta_description || ""} onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })} rows={2} className="text-xs" /></div>
                  </div>
                  <div className="space-y-2">
                    <Label>Image principale</Label>
                    <div className="relative group overflow-hidden rounded-xl border-2 border-dashed border-slate-200 aspect-video flex items-center justify-center bg-slate-50">
                      {localPreview || formData.image_url ? (
                        <>
                          <img 
                            src={localPreview || formData.image_url} 
                            alt="Aperçu" 
                            className={`w-full h-full object-cover transition-all duration-300 ${isUploading ? 'opacity-40 blur-[2px]' : ''}`}
                          />
                          {isUploading && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            </div>
                          )}
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, image_url: "" }));
                              setLocalPreview(null);
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <div className="text-center p-6">
                          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <ImagePlus className="h-6 w-6 text-slate-400" />
                          </div>
                          <p className="text-sm text-slate-500 font-medium tracking-tight">Cliquer pour ajouter une photo</p>
                          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">JPG, PNG ou WEBP • Max 5Mo</p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={handleImageUpload}
                        accept="image/*"
                        disabled={isUploading}
                      />
                    </div>
                    
                    {(localPreview || formData.image_url) && (
                      <div className={`mt-3 flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${isUploading ? 'bg-slate-50 border-slate-100 text-slate-400' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
                        {isUploading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle className="h-4 w-4" />
                        )}
                        <span className="text-xs font-bold tracking-tight uppercase">
                          {isUploading ? "Envoi vers le serveur..." : "Photo prête et sécurisée"}
                        </span>
                      </div>
                    )}
                    {uploadStatus && (
                      <pre className="mt-2 p-3 bg-slate-900 text-green-400 text-[11px] rounded-lg font-mono whitespace-pre-wrap max-h-40 overflow-auto border border-slate-700">
                        {uploadStatus}
                      </pre>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-1 p-2 border rounded-t-lg bg-muted/30">
                      {toolbarButtons.map((btn, idx) => (
                        <Button key={idx} type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={btn.action}><btn.icon className="h-4 w-4" /></Button>
                      ))}
                    </div>
                    <Textarea ref={textareaRef} value={contentText} onChange={(e) => setContentText(e.target.value)} rows={12} className="font-mono text-sm rounded-t-none border-t-0" />
                  </div>
                </div>
              </ScrollArea>
              <div className="hidden lg:block border-l pl-4">
                <ScrollArea className="h-[calc(80vh-120px)] border rounded-lg p-4 bg-background">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{contentText}</ReactMarkdown>
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4 px-6 pb-6">
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">Annuler</Button>
            <Button 
              onClick={handleSubmit} 
              disabled={isUploading || !formData.title}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-95"
            >
              {isUploading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Synchronisation...</>
              ) : (
                selectedGuide ? "Mettre à jour l'article" : "Créer l'article"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle><AlertDialogDescription>Cette action est irréversible.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Supprimer</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
