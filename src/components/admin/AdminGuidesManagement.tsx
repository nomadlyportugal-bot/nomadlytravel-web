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
    is_published: false,
    display_order: 0,
  });

  const [contentText, setContentText] = useState("");
  const [isUploading, setIsUploading] = useState(false);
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

  // Auto-save effect - triggers on formData or contentText changes when dialog is open
  useEffect(() => {
    if (!dialogOpen) return;

    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Skip auto-save if form is empty
    if (!formData.title && !formData.excerpt && !contentText) {
      return;
    }

    setDraftStatus('unsaved');

    // Set new timeout for auto-save
    autoSaveTimeoutRef.current = setTimeout(() => {
      setDraftStatus('saving');
      saveDraft({
        formData,
        contentText,
        selectedGuideId: selectedGuide?.id || null,
      });
    }, AUTO_SAVE_DELAY);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [formData, contentText, dialogOpen, selectedGuide, saveDraft]);

  // Check for existing draft when component mounts or dialog opens
  useEffect(() => {
    if (dialogOpen && !selectedGuide) {
      const draft = loadDraft();
      if (draft && !draft.selectedGuideId) {
        // Only restore draft for new guides, not when editing existing ones
        const savedDate = new Date(draft.savedAt);
        const timeDiff = Date.now() - savedDate.getTime();
        const hoursDiff = timeDiff / (1000 * 60 * 60);

        // Only restore drafts less than 24 hours old
        if (hoursDiff < 24) {
          toast.info(
            "Brouillon récupéré",
            {
              description: `Sauvegardé ${format(savedDate, "le dd MMM à HH:mm", { locale: fr })}`,
              action: {
                label: "Effacer",
                onClick: () => {
                  clearDraft();
                  resetForm();
                },
              },
            }
          );
          setFormData(draft.formData);
          setContentText(draft.contentText);
          setLastSavedAt(savedDate);
        }
      }
    }
  }, [dialogOpen, selectedGuide, loadDraft, clearDraft]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Veuillez sélectionner une image");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 5 Mo");
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `guide-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('guides')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('guides')
        .getPublicUrl(filePath);

      setFormData({ ...formData, image_url: publicUrl });
      toast.success("Image téléchargée avec succès");
    } catch (error) {
      console.error('Upload error:', error);
      toast.error("Erreur lors du téléchargement de l'image");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, image_url: "" });
  };

  // Content image upload for Markdown
  const handleContentImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error("Veuillez sélectionner une image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 5 Mo");
      return;
    }

    setIsUploadingContentImage(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `guide-content-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('guides')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('guides')
        .getPublicUrl(filePath);

      // Insert image markdown at cursor position
      insertAtCursor(`![${file.name}](${publicUrl})`);
      toast.success("Image insérée avec succès");
    } catch (error) {
      console.error('Upload error:', error);
      toast.error("Erreur lors du téléchargement de l'image");
    } finally {
      setIsUploadingContentImage(false);
      if (contentImageInputRef.current) {
        contentImageInputRef.current.value = '';
      }
    }
  };

  // Insert text at cursor position in textarea
  const insertAtCursor = (text: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setContentText(contentText + text);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText = contentText.substring(0, start) + text + contentText.substring(end);
    setContentText(newText);

    // Set cursor position after inserted text
    setTimeout(() => {
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
      textarea.focus();
    }, 0);
  };

  // Wrap selected text with markdown syntax
  const wrapSelection = (before: string, after: string = before) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = contentText.substring(start, end);
    const newText = contentText.substring(0, start) + before + selectedText + after + contentText.substring(end);
    setContentText(newText);

    setTimeout(() => {
      if (selectedText) {
        textarea.selectionStart = start + before.length;
        textarea.selectionEnd = end + before.length;
      } else {
        textarea.selectionStart = textarea.selectionEnd = start + before.length;
      }
      textarea.focus();
    }, 0);
  };

  // Insert at start of current line
  const insertAtLineStart = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const textBefore = contentText.substring(0, start);
    const lineStart = textBefore.lastIndexOf('\n') + 1;
    const newText = contentText.substring(0, lineStart) + prefix + contentText.substring(lineStart);
    setContentText(newText);

    setTimeout(() => {
      textarea.selectionStart = textarea.selectionEnd = start + prefix.length;
      textarea.focus();
    }, 0);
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
      is_published: false,
      display_order: 0,
    });
    setContentText("");
    setSelectedGuide(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (guide: Guide) => {
    setSelectedGuide(guide);
    setFormData({
      title: guide.title,
      excerpt: guide.excerpt,
      category: guide.category,
      read_time: guide.read_time,
      image_url: guide.image_url || "",
      content: guide.content,
      is_published: guide.is_published,
      display_order: guide.display_order,
    });
    // Join content - if it's markdown it's likely a single element
    setContentText(guide.content.join("\n\n"));
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    // Store markdown content as single element array to preserve formatting
    const guideData = {
      ...formData,
      content: [contentText.trim()],
    };

    if (selectedGuide) {
      await updateGuide.mutateAsync({ id: selectedGuide.id, ...guideData });
    } else {
      await createGuide.mutateAsync(guideData);
    }
    
    // Clear draft after successful save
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
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{guides?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Publiés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{publishedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Brouillons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{draftCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Liste des guides</h3>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau guide
        </Button>
      </div>

      {/* Table */}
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
                <TableCell className="font-medium max-w-xs truncate">
                  {guide.title}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{guide.category}</Badge>
                </TableCell>
                <TableCell>
                  {guide.is_published ? (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Publié
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <FileText className="mr-1 h-3 w-3" />
                      Brouillon
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {format(new Date(guide.created_at), "dd MMM yyyy", { locale: fr })}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleTogglePublish(guide)}
                      title={guide.is_published ? "Dépublier" : "Publier"}
                    >
                      {guide.is_published ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(guide)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setGuideToDelete(guide);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {(!guides || guides.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  <BookOpen className="mx-auto h-8 w-8 mb-2 opacity-50" />
                  Aucun guide pour le moment
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open && !selectedGuide) {
          // Save draft when closing new guide dialog
          if (formData.title || formData.excerpt || contentText) {
            saveDraft({
              formData,
              contentText,
              selectedGuideId: null,
            });
          }
        }
      }}>
        <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>
                {selectedGuide ? "Modifier le guide" : "Créer un nouveau guide"}
              </DialogTitle>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {draftStatus === 'saving' && (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Sauvegarde...</span>
                  </>
                )}
                {draftStatus === 'saved' && lastSavedAt && (
                  <>
                    <Cloud className="h-3 w-3 text-green-500" />
                    <span>Brouillon sauvegardé à {format(lastSavedAt, "HH:mm", { locale: fr })}</span>
                  </>
                )}
                {draftStatus === 'unsaved' && (
                  <>
                    <CloudOff className="h-3 w-3 text-orange-500" />
                    <span>Modifications non sauvegardées</span>
                  </>
                )}
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
              {/* Left column - Form */}
              <ScrollArea className="h-[calc(80vh-120px)] pr-4">
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <Label htmlFor="title">Titre *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Titre du guide"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="excerpt">Résumé *</Label>
                    <Textarea
                      id="excerpt"
                      value={formData.excerpt}
                      onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                      placeholder="Court résumé du guide"
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Catégorie *</Label>
                      <Input
                        id="category"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        placeholder="Ex: Conseils pratiques"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="read_time">Temps de lecture</Label>
                      <Input
                        id="read_time"
                        value={formData.read_time}
                        onChange={(e) => setFormData({ ...formData, read_time: e.target.value })}
                        placeholder="Ex: 5 min"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Image du guide</Label>
                    {formData.image_url ? (
                      <div className="relative">
                        <img
                          src={formData.image_url}
                          alt="Aperçu"
                          className="w-full h-32 object-cover rounded-lg"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=400';
                          }}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={removeImage}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                        {isUploading ? (
                          <div className="flex flex-col items-center gap-2">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            <span className="text-sm text-muted-foreground">Téléchargement...</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            <Image className="h-6 w-6 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">Télécharger une image</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="content">Contenu (Markdown)</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="lg:hidden"
                        onClick={() => setShowPreview(!showPreview)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        {showPreview ? "Éditeur" : "Aperçu"}
                      </Button>
                    </div>
                    
                    {/* Formatting Toolbar */}
                    <TooltipProvider>
                      <div className="flex flex-wrap items-center gap-1 p-2 border rounded-t-lg bg-muted/30">
                        {toolbarButtons.map((btn, idx) => (
                          <Tooltip key={idx}>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={btn.action}
                              >
                                <btn.icon className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              {btn.label}
                            </TooltipContent>
                          </Tooltip>
                        ))}
                        
                        <div className="w-px h-6 bg-border mx-1" />
                        
                        {/* Insert Image Button */}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => contentImageInputRef.current?.click()}
                              disabled={isUploadingContentImage}
                            >
                              {isUploadingContentImage ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <ImagePlus className="h-4 w-4" />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">
                            Insérer une image
                          </TooltipContent>
                        </Tooltip>
                        <input
                          ref={contentImageInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleContentImageUpload}
                        />
                      </div>
                    </TooltipProvider>
                    
                    <Textarea
                      ref={textareaRef}
                      id="content"
                      value={contentText}
                      onChange={(e) => setContentText(e.target.value)}
                      placeholder="# Introduction

Votre **texte en gras** et *en italique*.

## Première section

- Point 1
- Point 2

Contenu..."
                      rows={16}
                      className="font-mono text-sm rounded-t-none border-t-0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="display_order">Ordre d'affichage</Label>
                    <Input
                      id="display_order"
                      type="number"
                      value={formData.display_order}
                      onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
              </ScrollArea>

              {/* Right column - Preview */}
              <div className="hidden lg:block border-l pl-4">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-medium">Aperçu en temps réel</Label>
                  <Badge variant="outline" className="text-xs">Live</Badge>
                </div>
                <ScrollArea className="h-[calc(80vh-120px)] border rounded-lg p-4 bg-background">
                  {contentText ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown
                        components={{
                          h1: ({ children }) => <h1 className="text-2xl font-bold mt-4 mb-2 text-foreground">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-xl font-semibold mt-3 mb-2 border-b pb-1 text-foreground">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-lg font-semibold mt-2 mb-1 text-foreground">{children}</h3>,
                          p: ({ children }) => <p className="text-foreground/90 leading-relaxed mb-3">{children}</p>,
                          ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
                          li: ({ children }) => <li className="text-foreground/90">{children}</li>,
                          strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
                          em: ({ children }) => <em className="italic">{children}</em>,
                          a: ({ href, children }) => (
                            <a href={href} className="text-primary hover:underline">
                              {children}
                            </a>
                          ),
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-primary pl-3 italic text-muted-foreground my-3">
                              {children}
                            </blockquote>
                          ),
                          img: ({ src, alt }) => (
                            <img 
                              src={src} 
                              alt={alt || ''} 
                              className="max-w-full h-auto rounded-lg my-4 shadow-md"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ),
                        }}
                      >
                        {contentText}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Commencez à écrire pour voir l'aperçu</p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!formData.title || !formData.excerpt || !formData.category || createGuide.isPending || updateGuide.isPending}
            >
              {(createGuide.isPending || updateGuide.isPending) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {selectedGuide ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce guide ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le guide "{guideToDelete?.title}" sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteGuide.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
