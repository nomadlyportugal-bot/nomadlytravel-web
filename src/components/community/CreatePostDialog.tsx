import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Image as ImageIcon, X } from "lucide-react";
import { useCreatePost } from "@/hooks/useCommunityPosts";
import { Badge } from "@/components/ui/badge";

const POST_TYPES = [
  { value: "experience", label: "🌍 Expérience", description: "Partagez votre aventure" },
  { value: "question", label: "❓ Question", description: "Posez une question" },
  { value: "advice", label: "💡 Astuce", description: "Donnez un conseil" },
  { value: "photo", label: "📸 Photo", description: "Partagez des photos" },
];

const POPULAR_TAGS = [
  "van-life", "roadtrip", "nature", "voyage", "cuisine",
  "camping-sauvage", "conseils", "itinéraire", "découverte"
];

export const CreatePostDialog = () => {
  const [open, setOpen] = useState(false);
  const [postType, setPostType] = useState<string>("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const createPost = useCreatePost();

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setPhotos(Array.from(e.target.files).slice(0, 6));
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const addTag = (tag: string) => {
    if (tag && !tags.includes(tag) && tags.length < 5) {
      setTags([...tags, tag]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = async () => {
    if (!postType || !content) return;

    await createPost.mutateAsync({
      postType,
      title: title || undefined,
      content,
      photos: photos.length > 0 ? photos : undefined,
      tags: tags.length > 0 ? tags : undefined,
    });

    // Reset form
    setPostType("");
    setTitle("");
    setContent("");
    setPhotos([]);
    setTags([]);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 rounded-full h-14 w-14 shadow-lg md:h-auto md:w-auto md:rounded-md md:px-4">
          <Plus className="h-6 w-6 md:mr-2" />
          <span className="hidden md:inline">Créer un post</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer un post</DialogTitle>
          <DialogDescription>
            Partagez votre expérience avec la communauté Nomadly
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Post Type */}
          <div>
            <Label>Type de post</Label>
            <Select value={postType} onValueChange={setPostType}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un type" />
              </SelectTrigger>
              <SelectContent>
                {POST_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div>
                      <div>{type.label}</div>
                      <div className="text-xs text-muted-foreground">{type.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div>
            <Label>Titre (optionnel)</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Donnez un titre à votre post"
              maxLength={100}
            />
          </div>

          {/* Content */}
          <div>
            <Label>Contenu *</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Partagez votre histoire, posez votre question..."
              rows={6}
              required
            />
          </div>

          {/* Photos */}
          <div>
            <Label>Photos (max 6)</Label>
            <div className="mt-2">
              <label className="cursor-pointer">
                <div className="border-2 border-dashed rounded-lg p-4 text-center hover:bg-muted/50 transition">
                  <ImageIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Cliquez pour ajouter des photos
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Preview ${index}`}
                        className="rounded-lg object-cover w-full h-24"
                      />
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => removePhoto(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label>Tags (max 5)</Label>
            <div className="flex gap-2 mt-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                placeholder="Ajouter un tag"
                disabled={tags.length >= 5}
              />
              <Button onClick={() => addTag(tagInput)} disabled={tags.length >= 5}>
                Ajouter
              </Button>
            </div>

            {/* Popular tags */}
            <div className="flex flex-wrap gap-2 mt-2">
              {POPULAR_TAGS.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                  onClick={() => addTag(tag)}
                >
                  #{tag}
                </Badge>
              ))}
            </div>

            {/* Selected tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((tag) => (
                  <Badge key={tag} className="cursor-pointer" onClick={() => removeTag(tag)}>
                    #{tag}
                    <X className="h-3 w-3 ml-1" />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!postType || !content || createPost.isPending}
            className="w-full"
          >
            {createPost.isPending ? "Publication..." : "Publier"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
