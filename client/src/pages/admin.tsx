import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation, Switch, Route, Link } from "wouter";
import { Shield, Database, Cross, Sparkles, Plus, Pencil, Trash2, Users, BookOpen, Church, LogOut } from "lucide-react";
import { ObjectUploader } from "@/components/ObjectUploader";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type {
  SelectMassPart,
  SelectLiturgicalObject,
  SelectSacrament,
  SelectSaint,
  SelectMassResponse,
  SelectUser,
  AgeGroup
} from "@shared/schema";

interface UserData {
  id: number;
  isAdmin: boolean;
  displayName: string;
}

const AGE_GROUPS: { id: AgeGroup; label: string }[] = [
  { id: "children", label: "Children (7-12)" },
  { id: "teens", label: "Teens (13-16)" },
  { id: "young-adults", label: "Young Adults (16-25)" },
];

const massPartFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  order: z.coerce.number().int().positive("Order must be a positive number"),
  description: z.string().min(1, "Description is required"),
  category: z.string().optional(),
  ageGroups: z.array(z.string()).min(1, "Select at least one age group"),
});

const liturgicalObjectFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string().min(1, "Image URL is required").refine(
    (val) => val.startsWith("/objects/") || val.startsWith("http://") || val.startsWith("https://"),
    "Must be a valid URL or object storage path"
  ),
  funFact: z.string().optional(),
  ageGroups: z.array(z.string()).min(1, "Select at least one age group"),
});

const sacramentFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  matter: z.string().optional(),
  form: z.string().optional(),
  minister: z.string().optional(),
  effects: z.string().optional(),
  ageGroups: z.array(z.string()).min(1, "Select at least one age group"),
});

const saintFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  biography: z.string().min(1, "Biography is required"),
  feastDay: z.string().optional(),
  patronOf: z.string().optional(),
  miracle: z.string().optional(),
  imageUrl: z.string().optional().refine(
    (val) => !val || val === "" || val.startsWith("/objects/") || val.startsWith("http://") || val.startsWith("https://"),
    "Must be a valid URL or object storage path"
  ).or(z.literal("")),
  ageGroups: z.array(z.string()).min(1, "Select at least one age group"),
});

const massResponseFormSchema = z.object({
  priestPhrase: z.string().min(1, "Priest phrase is required"),
  correctResponse: z.string().min(1, "Correct response is required"),
  wrongOptions: z.string().min(1, "Wrong options are required (comma-separated)"),
  explanation: z.string().optional(),
  audioUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  ageGroups: z.array(z.string()).min(1, "Select at least one age group"),
});

const userFormSchema = z.object({
  displayName: z.string().optional(),
  ageGroup: z.string().nullable(),
  isAdmin: z.boolean(),
});

async function normalizeUploadedPath(uploadedUrl: string): Promise<string> {
  try {
    const response = await fetch("/api/admin/images/normalize-path", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ path: uploadedUrl }),
    });
    
    if (!response.ok) {
      console.error("Failed to normalize path");
      return uploadedUrl;
    }
    
    const { normalizedPath } = await response.json();
    return normalizedPath;
  } catch (error) {
    console.error("Error normalizing path:", error);
    return uploadedUrl;
  }
}

function MassPartsTab() {
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<SelectMassPart | null>(null);
  const [deleteItem, setDeleteItem] = useState<SelectMassPart | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: massParts, isLoading } = useQuery<SelectMassPart[]>({
    queryKey: ["/api/admin/mass-parts"],
  });

  const form = useForm<z.infer<typeof massPartFormSchema>>({
    resolver: zodResolver(massPartFormSchema),
    defaultValues: {
      name: "",
      order: 1,
      description: "",
      category: "",
      ageGroups: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof massPartFormSchema>) => {
      return apiRequest("POST", "/api/admin/mass-parts", { ...data, ageGroups: data.ageGroups as AgeGroup[] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mass-parts"] });
      toast({ title: "Success", description: "Mass part created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create mass part", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof massPartFormSchema>) => {
      return apiRequest("PUT", `/api/admin/mass-parts/${editItem!.id}`, { ...data, ageGroups: data.ageGroups as AgeGroup[] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mass-parts"] });
      toast({ title: "Success", description: "Mass part updated successfully" });
      setIsDialogOpen(false);
      setEditItem(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update mass part", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/mass-parts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mass-parts"] });
      toast({ title: "Success", description: "Mass part deleted successfully" });
      setDeleteItem(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete mass part", variant: "destructive" });
    },
  });

  const onSubmit = (data: z.infer<typeof massPartFormSchema>) => {
    if (editItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: SelectMassPart) => {
    setEditItem(item);
    form.reset({
      name: item.name,
      order: item.order,
      description: item.description,
      category: item.category || "",
      ageGroups: item.ageGroups,
    });
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditItem(null);
    form.reset();
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Mass Parts Management</CardTitle>
              <CardDescription>
                Manage the order and parts of the Holy Mass for different age groups
              </CardDescription>
            </div>
            <Button onClick={handleAdd} data-testid="button-add-mass-part">
              <Plus className="h-4 w-4 mr-2" />
              Add Mass Part
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {massParts?.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`mass-part-${item.id}`}>
                <div className="flex-1">
                  <div className="font-medium">{item.order}. {item.name}</div>
                  <div className="text-sm text-muted-foreground">{item.description}</div>
                  <div className="flex gap-2 mt-2">
                    {item.ageGroups.map((ag) => (
                      <span key={ag} className="text-xs px-2 py-1 bg-primary/10 rounded">
                        {AGE_GROUPS.find((g) => g.id === ag)?.label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(item)} data-testid={`button-edit-mass-part-${item.id}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDeleteItem(item)} data-testid={`button-delete-mass-part-${item.id}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Mass Part" : "Add Mass Part"}</DialogTitle>
            <DialogDescription>
              {editItem ? "Update the mass part details" : "Create a new mass part"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Entrance" data-testid="input-mass-part-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="order"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Order</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} placeholder="1" data-testid="input-mass-part-order" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Description of this part..." data-testid="input-mass-part-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Liturgy of the Word" data-testid="input-mass-part-category" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ageGroups"
                render={() => (
                  <FormItem>
                    <FormLabel>Age Groups</FormLabel>
                    <FormDescription>Select the age groups for this content</FormDescription>
                    {AGE_GROUPS.map((group) => (
                      <FormField
                        key={group.id}
                        control={form.control}
                        name="ageGroups"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(group.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, group.id])
                                    : field.onChange(field.value?.filter((val) => val !== group.id));
                                }}
                                data-testid={`checkbox-age-group-${group.id}`}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">{group.label}</FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-mass-part">
                  {editItem ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItem?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} data-testid="button-confirm-delete">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function LiturgicalObjectsTab() {
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<SelectLiturgicalObject | null>(null);
  const [deleteItem, setDeleteItem] = useState<SelectLiturgicalObject | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<"upload" | "url">("url");

  const { data: objects, isLoading } = useQuery<SelectLiturgicalObject[]>({
    queryKey: ["/api/admin/liturgical-objects"],
  });

  const form = useForm<z.infer<typeof liturgicalObjectFormSchema>>({
    resolver: zodResolver(liturgicalObjectFormSchema),
    defaultValues: {
      name: "",
      description: "",
      imageUrl: "",
      funFact: "",
      ageGroups: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof liturgicalObjectFormSchema>) => {
      return apiRequest("POST", "/api/admin/liturgical-objects", { ...data, ageGroups: data.ageGroups as AgeGroup[] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/liturgical-objects"] });
      toast({ title: "Success", description: "Liturgical object created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create liturgical object", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof liturgicalObjectFormSchema>) => {
      return apiRequest("PUT", `/api/admin/liturgical-objects/${editItem!.id}`, { ...data, ageGroups: data.ageGroups as AgeGroup[] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/liturgical-objects"] });
      toast({ title: "Success", description: "Liturgical object updated successfully" });
      setIsDialogOpen(false);
      setEditItem(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update liturgical object", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/liturgical-objects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/liturgical-objects"] });
      toast({ title: "Success", description: "Liturgical object deleted successfully" });
      setDeleteItem(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete liturgical object", variant: "destructive" });
    },
  });

  const onSubmit = (data: z.infer<typeof liturgicalObjectFormSchema>) => {
    if (editItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: SelectLiturgicalObject) => {
    setEditItem(item);
    form.reset({
      name: item.name,
      description: item.description,
      imageUrl: item.imageUrl,
      funFact: item.funFact || "",
      ageGroups: item.ageGroups,
    });
    setUploadMode("url");
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditItem(null);
    form.reset();
    setUploadMode("url");
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Liturgical Objects Management</CardTitle>
              <CardDescription>
                Manage sacred objects used during Mass and their educational content
              </CardDescription>
            </div>
            <Button onClick={handleAdd} data-testid="button-add-liturgical-object">
              <Plus className="h-4 w-4 mr-2" />
              Add Object
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {objects?.map((item) => (
              <div key={item.id} className="border rounded-lg overflow-hidden" data-testid={`liturgical-object-${item.id}`}>
                <div className="aspect-video bg-muted relative">
                  {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />}
                </div>
                <div className="p-4">
                  <div className="font-medium mb-2">{item.name}</div>
                  <div className="text-sm text-muted-foreground mb-3">{item.description.substring(0, 100)}...</div>
                  <div className="flex gap-2 mb-3">
                    {item.ageGroups.map((ag) => (
                      <span key={ag} className="text-xs px-2 py-1 bg-primary/10 rounded">
                        {AGE_GROUPS.find((g) => g.id === ag)?.label}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(item)} data-testid={`button-edit-liturgical-object-${item.id}`}>
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteItem(item)} data-testid={`button-delete-liturgical-object-${item.id}`}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Liturgical Object" : "Add Liturgical Object"}</DialogTitle>
            <DialogDescription>
              {editItem ? "Update the object details" : "Create a new liturgical object"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Chalice" data-testid="input-liturgical-object-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Description..." data-testid="input-liturgical-object-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => {
                  const [imageError, setImageError] = useState(false);
                  const currentUrl = field.value;
                  
                  useEffect(() => {
                    setImageError(false);
                  }, [currentUrl]);

                  return (
                    <FormItem>
                      <FormLabel>Image</FormLabel>
                      
                      <div className="flex gap-4 mb-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={uploadMode === "url"}
                            onChange={() => setUploadMode("url")}
                            data-testid="radio-url-mode"
                          />
                          <span className="text-sm">Paste URL</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={uploadMode === "upload"}
                            onChange={() => setUploadMode("upload")}
                            data-testid="radio-upload-mode"
                          />
                          <span className="text-sm">Upload Image</span>
                        </label>
                      </div>

                      {uploadMode === "url" ? (
                        <FormControl>
                          <Input {...field} placeholder="https://..." data-testid="input-liturgical-object-image-url" />
                        </FormControl>
                      ) : (
                        <ObjectUploader
                          maxNumberOfFiles={1}
                          maxFileSize={10485760}
                          allowedFileTypes={["image/*"]}
                          onGetUploadParameters={async () => {
                            const response = await fetch("/api/admin/images/upload", { 
                              method: "POST",
                              credentials: "include"
                            });
                            const { uploadURL } = await response.json();
                            return { method: "PUT", url: uploadURL };
                          }}
                          onComplete={async (result) => {
                            if (result.successful?.[0]?.uploadURL) {
                              const uploadedUrl = result.successful[0].uploadURL.split("?")[0];
                              const normalizedPath = await normalizeUploadedPath(uploadedUrl);
                              field.onChange(normalizedPath);
                            }
                          }}
                          buttonVariant="outline"
                        >
                          Upload Image File
                        </ObjectUploader>
                      )}

                      {field.value && (
                        <div className="mt-2 border rounded-lg overflow-hidden bg-muted min-h-[12rem] flex items-center justify-center">
                          {!imageError ? (
                            <img 
                              src={field.value} 
                              alt="Preview" 
                              className="w-full h-48 object-cover"
                              onError={() => setImageError(true)}
                            />
                          ) : (
                            <div className="text-sm text-muted-foreground p-4 text-center">
                              Failed to load image. Please check the URL.
                            </div>
                          )}
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
              <FormField
                control={form.control}
                name="funFact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fun Fact (Optional)</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Interesting fact..." data-testid="input-liturgical-object-fun-fact" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ageGroups"
                render={() => (
                  <FormItem>
                    <FormLabel>Age Groups</FormLabel>
                    {AGE_GROUPS.map((group) => (
                      <FormField
                        key={group.id}
                        control={form.control}
                        name="ageGroups"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(group.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, group.id])
                                    : field.onChange(field.value?.filter((val) => val !== group.id));
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">{group.label}</FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-liturgical-object">
                  {editItem ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItem?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} data-testid="button-confirm-delete">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function SaintsTab() {
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<SelectSaint | null>(null);
  const [deleteItem, setDeleteItem] = useState<SelectSaint | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<"upload" | "url">("url");

  const { data: saints, isLoading } = useQuery<SelectSaint[]>({
    queryKey: ["/api/admin/saints"],
  });

  const form = useForm<z.infer<typeof saintFormSchema>>({
    resolver: zodResolver(saintFormSchema),
    defaultValues: {
      name: "",
      biography: "",
      feastDay: "",
      patronOf: "",
      miracle: "",
      imageUrl: "",
      ageGroups: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof saintFormSchema>) => {
      const payload = { ...data, ageGroups: data.ageGroups as AgeGroup[] };
      if (!payload.imageUrl) delete (payload as any).imageUrl;
      return apiRequest("POST", "/api/admin/saints", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/saints"] });
      toast({ title: "Success", description: "Saint created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create saint", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof saintFormSchema>) => {
      const payload = { ...data, ageGroups: data.ageGroups as AgeGroup[] };
      if (!payload.imageUrl) delete (payload as any).imageUrl;
      return apiRequest("PUT", `/api/admin/saints/${editItem!.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/saints"] });
      toast({ title: "Success", description: "Saint updated successfully" });
      setIsDialogOpen(false);
      setEditItem(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update saint", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/saints/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/saints"] });
      toast({ title: "Success", description: "Saint deleted successfully" });
      setDeleteItem(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete saint", variant: "destructive" });
    },
  });

  const onSubmit = (data: z.infer<typeof saintFormSchema>) => {
    if (editItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: SelectSaint) => {
    setEditItem(item);
    form.reset({
      name: item.name,
      biography: item.biography,
      feastDay: item.feastDay || "",
      patronOf: item.patronOf || "",
      miracle: item.miracle || "",
      imageUrl: item.imageUrl || "",
      ageGroups: item.ageGroups,
    });
    setUploadMode("url");
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditItem(null);
    form.reset();
    setUploadMode("url");
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Saints Management</CardTitle>
              <CardDescription>
                Manage saint biographies, feast days, and trivia content
              </CardDescription>
            </div>
            <Button onClick={handleAdd} data-testid="button-add-saint">
              <Plus className="h-4 w-4 mr-2" />
              Add Saint
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {saints?.map((item) => (
              <div key={item.id} className="border rounded-lg p-4" data-testid={`saint-${item.id}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-lg mb-1">{item.name}</div>
                    {item.feastDay && <div className="text-sm text-muted-foreground mb-2">Feast Day: {item.feastDay}</div>}
                    <div className="text-sm mb-3">{item.biography.substring(0, 150)}...</div>
                    {item.patronOf && <div className="text-sm mb-2"><span className="font-medium">Patron of:</span> {item.patronOf}</div>}
                    <div className="flex gap-2">
                      {item.ageGroups.map((ag) => (
                        <span key={ag} className="text-xs px-2 py-1 bg-primary/10 rounded">
                          {AGE_GROUPS.find((g) => g.id === ag)?.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(item)} data-testid={`button-edit-saint-${item.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteItem(item)} data-testid={`button-delete-saint-${item.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Saint" : "Add Saint"}</DialogTitle>
            <DialogDescription>
              {editItem ? "Update the saint details" : "Create a new saint"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="St. Francis of Assisi" data-testid="input-saint-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="biography"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Biography</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Life story..." data-testid="input-saint-biography" rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="feastDay"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Feast Day (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="October 4" data-testid="input-saint-feast-day" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="patronOf"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Patron Of (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Animals, Environment" data-testid="input-saint-patron-of" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="miracle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notable Miracle (Optional)</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Famous miracle..." data-testid="input-saint-miracle" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => {
                  const [imageError, setImageError] = useState(false);
                  const currentUrl = field.value;
                  
                  useEffect(() => {
                    setImageError(false);
                  }, [currentUrl]);

                  return (
                    <FormItem>
                      <FormLabel>Image (Optional)</FormLabel>
                      
                      <div className="flex gap-4 mb-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={uploadMode === "url"}
                            onChange={() => setUploadMode("url")}
                            data-testid="radio-url-mode"
                          />
                          <span className="text-sm">Paste URL</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={uploadMode === "upload"}
                            onChange={() => setUploadMode("upload")}
                            data-testid="radio-upload-mode"
                          />
                          <span className="text-sm">Upload Image</span>
                        </label>
                      </div>

                      {uploadMode === "url" ? (
                        <FormControl>
                          <Input {...field} placeholder="https://..." data-testid="input-saint-image-url" />
                        </FormControl>
                      ) : (
                        <ObjectUploader
                          maxNumberOfFiles={1}
                          maxFileSize={10485760}
                          allowedFileTypes={["image/*"]}
                          onGetUploadParameters={async () => {
                            const response = await fetch("/api/admin/images/upload", { 
                              method: "POST",
                              credentials: "include"
                            });
                            const { uploadURL } = await response.json();
                            return { method: "PUT", url: uploadURL };
                          }}
                          onComplete={async (result) => {
                            if (result.successful?.[0]?.uploadURL) {
                              const uploadedUrl = result.successful[0].uploadURL.split("?")[0];
                              const normalizedPath = await normalizeUploadedPath(uploadedUrl);
                              field.onChange(normalizedPath);
                            }
                          }}
                          buttonVariant="outline"
                        >
                          Upload Image File
                        </ObjectUploader>
                      )}

                      {field.value && (
                        <div className="mt-2 border rounded-lg overflow-hidden bg-muted min-h-[12rem] flex items-center justify-center">
                          {!imageError ? (
                            <img 
                              src={field.value} 
                              alt="Preview" 
                              className="w-full h-48 object-cover"
                              onError={() => setImageError(true)}
                            />
                          ) : (
                            <div className="text-sm text-muted-foreground p-4 text-center">
                              Failed to load image. Please check the URL.
                            </div>
                          )}
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
              <FormField
                control={form.control}
                name="ageGroups"
                render={() => (
                  <FormItem>
                    <FormLabel>Age Groups</FormLabel>
                    {AGE_GROUPS.map((group) => (
                      <FormField
                        key={group.id}
                        control={form.control}
                        name="ageGroups"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(group.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, group.id])
                                    : field.onChange(field.value?.filter((val) => val !== group.id));
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">{group.label}</FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-saint">
                  {editItem ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItem?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} data-testid="button-confirm-delete">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function SacramentsTab() {
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<SelectSacrament | null>(null);
  const [deleteItem, setDeleteItem] = useState<SelectSacrament | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: sacraments, isLoading } = useQuery<SelectSacrament[]>({
    queryKey: ["/api/admin/sacraments"],
  });

  const form = useForm<z.infer<typeof sacramentFormSchema>>({
    resolver: zodResolver(sacramentFormSchema),
    defaultValues: {
      name: "",
      description: "",
      matter: "",
      form: "",
      minister: "",
      effects: "",
      ageGroups: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof sacramentFormSchema>) => {
      return apiRequest("POST", "/api/admin/sacraments", { ...data, ageGroups: data.ageGroups as AgeGroup[] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sacraments"] });
      toast({ title: "Success", description: "Sacrament created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create sacrament", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof sacramentFormSchema>) => {
      return apiRequest("PUT", `/api/admin/sacraments/${editItem!.id}`, { ...data, ageGroups: data.ageGroups as AgeGroup[] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sacraments"] });
      toast({ title: "Success", description: "Sacrament updated successfully" });
      setIsDialogOpen(false);
      setEditItem(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update sacrament", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/sacraments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sacraments"] });
      toast({ title: "Success", description: "Sacrament deleted successfully" });
      setDeleteItem(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete sacrament", variant: "destructive" });
    },
  });

  const onSubmit = (data: z.infer<typeof sacramentFormSchema>) => {
    if (editItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: SelectSacrament) => {
    setEditItem(item);
    form.reset({
      name: item.name,
      description: item.description,
      matter: item.matter || "",
      form: item.form || "",
      minister: item.minister || "",
      effects: item.effects || "",
      ageGroups: item.ageGroups,
    });
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditItem(null);
    form.reset();
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Sacraments Management</CardTitle>
              <CardDescription>
                Manage content for the seven sacraments quiz game
              </CardDescription>
            </div>
            <Button onClick={handleAdd} data-testid="button-add-sacrament">
              <Plus className="h-4 w-4 mr-2" />
              Add Sacrament
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sacraments?.map((item) => (
              <div key={item.id} className="border rounded-lg p-4" data-testid={`sacrament-${item.id}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-lg mb-2">{item.name}</div>
                    <div className="text-sm text-muted-foreground mb-3">{item.description}</div>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      {item.matter && <div><span className="font-medium">Matter:</span> {item.matter}</div>}
                      {item.form && <div><span className="font-medium">Form:</span> {item.form}</div>}
                      {item.minister && <div><span className="font-medium">Minister:</span> {item.minister}</div>}
                      {item.effects && <div><span className="font-medium">Effects:</span> {item.effects}</div>}
                    </div>
                    <div className="flex gap-2">
                      {item.ageGroups.map((ag) => (
                        <span key={ag} className="text-xs px-2 py-1 bg-primary/10 rounded">
                          {AGE_GROUPS.find((g) => g.id === ag)?.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(item)} data-testid={`button-edit-sacrament-${item.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteItem(item)} data-testid={`button-delete-sacrament-${item.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Sacrament" : "Add Sacrament"}</DialogTitle>
            <DialogDescription>
              {editItem ? "Update the sacrament details" : "Create a new sacrament"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Baptism" data-testid="input-sacrament-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Description..." data-testid="input-sacrament-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="matter"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Matter (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Water" data-testid="input-sacrament-matter" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="form"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Form (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Words spoken" data-testid="input-sacrament-form" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="minister"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Minister (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Priest, Bishop" data-testid="input-sacrament-minister" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="effects"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Effects (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Spiritual effects" data-testid="input-sacrament-effects" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="ageGroups"
                render={() => (
                  <FormItem>
                    <FormLabel>Age Groups</FormLabel>
                    {AGE_GROUPS.map((group) => (
                      <FormField
                        key={group.id}
                        control={form.control}
                        name="ageGroups"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(group.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, group.id])
                                    : field.onChange(field.value?.filter((val) => val !== group.id));
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">{group.label}</FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-sacrament">
                  {editItem ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItem?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} data-testid="button-confirm-delete">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function MassResponsesTab() {
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<SelectMassResponse | null>(null);
  const [deleteItem, setDeleteItem] = useState<SelectMassResponse | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: massResponses, isLoading } = useQuery<SelectMassResponse[]>({
    queryKey: ["/api/admin/mass-responses"],
  });

  const form = useForm<z.infer<typeof massResponseFormSchema>>({
    resolver: zodResolver(massResponseFormSchema),
    defaultValues: {
      priestPhrase: "",
      correctResponse: "",
      wrongOptions: "",
      explanation: "",
      audioUrl: "",
      ageGroups: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: z.infer<typeof massResponseFormSchema>) => {
      const payload = {
        priestPhrase: data.priestPhrase,
        correctResponse: data.correctResponse,
        wrongOptions: data.wrongOptions.split(',').map(s => s.trim()),
        explanation: data.explanation,
        audioUrl: data.audioUrl,
        ageGroups: data.ageGroups as AgeGroup[],
      };
      if (!payload.audioUrl) delete (payload as any).audioUrl;
      if (!payload.explanation) delete (payload as any).explanation;
      return apiRequest("POST", "/api/admin/mass-responses", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mass-responses"] });
      toast({ title: "Success", description: "Mass response created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create mass response", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof massResponseFormSchema>) => {
      const payload = {
        priestPhrase: data.priestPhrase,
        correctResponse: data.correctResponse,
        wrongOptions: data.wrongOptions.split(',').map(s => s.trim()),
        explanation: data.explanation,
        audioUrl: data.audioUrl,
        ageGroups: data.ageGroups as AgeGroup[],
      };
      if (!payload.audioUrl) delete (payload as any).audioUrl;
      if (!payload.explanation) delete (payload as any).explanation;
      return apiRequest("PUT", `/api/admin/mass-responses/${editItem!.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mass-responses"] });
      toast({ title: "Success", description: "Mass response updated successfully" });
      setIsDialogOpen(false);
      setEditItem(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update mass response", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/mass-responses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mass-responses"] });
      toast({ title: "Success", description: "Mass response deleted successfully" });
      setDeleteItem(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete mass response", variant: "destructive" });
    },
  });

  const onSubmit = (data: z.infer<typeof massResponseFormSchema>) => {
    if (editItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: SelectMassResponse) => {
    setEditItem(item);
    form.reset({
      priestPhrase: item.priestPhrase,
      correctResponse: item.correctResponse,
      wrongOptions: item.wrongOptions.join(', '),
      explanation: item.explanation || "",
      audioUrl: item.audioUrl || "",
      ageGroups: item.ageGroups,
    });
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditItem(null);
    form.reset();
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Mass Responses Management</CardTitle>
              <CardDescription>
                Manage liturgical dialogue and responses for Mass participation games
              </CardDescription>
            </div>
            <Button onClick={handleAdd} data-testid="button-add-mass-response">
              <Plus className="h-4 w-4 mr-2" />
              Add Mass Response
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {massResponses?.map((item) => (
              <div key={item.id} className="border rounded-lg p-4" data-testid={`mass-response-${item.id}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="text-sm text-muted-foreground mb-1">Priest:</div>
                    <div className="font-medium mb-2">{item.priestPhrase}</div>
                    <div className="text-sm text-muted-foreground mb-1">Response:</div>
                    <div className="font-medium mb-3">{item.correctResponse}</div>
                    <div className="flex gap-2">
                      {item.ageGroups.map((ag) => (
                        <span key={ag} className="text-xs px-2 py-1 bg-primary/10 rounded">
                          {AGE_GROUPS.find((g) => g.id === ag)?.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(item)} data-testid={`button-edit-mass-response-${item.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteItem(item)} data-testid={`button-delete-mass-response-${item.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Mass Response" : "Add Mass Response"}</DialogTitle>
            <DialogDescription>
              {editItem ? "Update the mass response details" : "Create a new mass response"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="priestPhrase"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priest Phrase</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="The Lord be with you" data-testid="input-mass-response-priest-phrase" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="correctResponse"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correct Response</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="And with your spirit" data-testid="input-mass-response-correct-response" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="wrongOptions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wrong Options (comma-separated)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="And also with you, And to you too, Amen" data-testid="input-mass-response-wrong-options" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="explanation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Explanation (Optional)</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Catechetical explanation..." data-testid="input-mass-response-explanation" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="audioUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Audio URL (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://..." data-testid="input-mass-response-audio-url" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ageGroups"
                render={() => (
                  <FormItem>
                    <FormLabel>Age Groups</FormLabel>
                    <FormDescription>Select the age groups for this content</FormDescription>
                    {AGE_GROUPS.map((group) => (
                      <FormField
                        key={group.id}
                        control={form.control}
                        name="ageGroups"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(group.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, group.id])
                                    : field.onChange(field.value?.filter((val) => val !== group.id));
                                }}
                                data-testid={`checkbox-mass-response-age-group-${group.id}`}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">{group.label}</FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-mass-response">
                  {editItem ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this mass response. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} data-testid="button-confirm-delete">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function UsersTab() {
  const { toast } = useToast();
  const [editItem, setEditItem] = useState<SelectUser | null>(null);
  const [deleteItem, setDeleteItem] = useState<SelectUser | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: users, isLoading } = useQuery<SelectUser[]>({
    queryKey: ["/api/admin/users"],
  });

  const form = useForm<z.infer<typeof userFormSchema>>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      displayName: "",
      ageGroup: null,
      isAdmin: false,
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: z.infer<typeof userFormSchema>) => {
      return apiRequest("PUT", `/api/admin/users/${editItem!.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Success", description: "User updated successfully" });
      setIsDialogOpen(false);
      setEditItem(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update user", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Success", description: "User deleted successfully" });
      setDeleteItem(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete user", variant: "destructive" });
    },
  });

  const onSubmit = (data: z.infer<typeof userFormSchema>) => {
    updateMutation.mutate(data);
  };

  const handleEdit = (item: SelectUser) => {
    setEditItem(item);
    form.reset({
      displayName: item.displayName || "",
      ageGroup: item.ageGroup || null,
      isAdmin: item.isAdmin,
    });
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Users Management</CardTitle>
              <CardDescription>
                Manage user accounts, roles, and permissions
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users?.map((item) => (
              <div key={item.id} className="border rounded-lg p-4" data-testid={`user-${item.id}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-lg mb-1">{item.email}</div>
                    {item.displayName && <div className="text-sm mb-2">Display Name: {item.displayName}</div>}
                    <div className="flex gap-2 items-center mb-2">
                      <span className={`text-xs px-2 py-1 rounded ${item.isAdmin ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        {item.isAdmin ? 'Admin' : 'User'}
                      </span>
                      {item.ageGroup && (
                        <span className="text-xs px-2 py-1 bg-primary/10 rounded">
                          {AGE_GROUPS.find((g) => g.id === item.ageGroup)?.label}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Created: {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(item)} data-testid={`button-edit-user-${item.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteItem(item)} data-testid={`button-delete-user-${item.id}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update the user details and permissions
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Name (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="John Doe" data-testid="input-user-display-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ageGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age Group (Optional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger data-testid="select-user-age-group">
                          <SelectValue placeholder="Select age group" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {AGE_GROUPS.map((group) => (
                          <SelectItem key={group.id} value={group.id}>
                            {group.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isAdmin"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-user-is-admin"
                      />
                    </FormControl>
                    <FormLabel className="font-normal">Administrator</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-user">
                  Update
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItem?.email}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteItem && deleteMutation.mutate(deleteItem.id)} data-testid="button-confirm-delete">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

const ADMIN_NAV_ITEMS = [
  { id: "mass-parts", label: "Mass Parts", icon: Cross, path: "/admin/mass-parts" },
  { id: "liturgical-objects", label: "Liturgical Objects", icon: Sparkles, path: "/admin/objects" },
  { id: "sacraments", label: "Sacraments", icon: Church, path: "/admin/sacraments" },
  { id: "saints", label: "Saints", icon: Shield, path: "/admin/saints" },
  { id: "mass-responses", label: "Mass Responses", icon: BookOpen, path: "/admin/responses" },
  { id: "users", label: "Users", icon: Users, path: "/admin/users" },
];

function Redirect({ to }: { to: string }) {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    setLocation(to);
  }, [to, setLocation]);
  
  return null;
}

function AdminSidebar({ user }: { user: UserData }) {
  const [location] = useLocation();
  const { toast } = useToast();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout failed");
    },
    onSuccess: () => {
      toast({ title: "Signed out successfully" });
      window.location.href = "/";
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to sign out", variant: "destructive" });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-2">
          <Database className="h-6 w-6 text-primary" />
          <div>
            <h2 className="font-serif font-bold text-lg">Admin Dashboard</h2>
            <p className="text-xs text-muted-foreground">Content Management</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Modules</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ADMIN_NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton asChild isActive={location === item.path}>
                    <Link href={item.path} data-testid={`nav-${item.id}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-primary/10 text-primary">
                {user.displayName?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{user.displayName || "Admin User"}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {user.isAdmin ? "Admin" : "User"}
                </Badge>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="w-full"
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {logoutMutation.isPending ? "Signing out..." : "Sign Out"}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const { data, isLoading } = useQuery<{ user: UserData | null }>({
    queryKey: ["/api/me"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const user = data?.user;

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Authentication Required
            </CardTitle>
            <CardDescription>
              You must be signed in to access the admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = "/api/login"} className="w-full" data-testid="button-admin-login">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user.isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You do not have permission to access the admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} variant="outline" className="w-full" data-testid="button-go-home">
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden">
        <AdminSidebar user={user} />
        <SidebarInset className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-6 py-8">
              <Switch>
                <Route path="/admin/mass-parts">
                  <div className="mb-6">
                    <h1 className="text-2xl font-serif font-bold text-primary mb-1">Mass Parts</h1>
                    <p className="text-sm text-muted-foreground">Manage Mass part sequences and descriptions</p>
                  </div>
                  <MassPartsTab />
                </Route>
                <Route path="/admin/objects">
                  <div className="mb-6">
                    <h1 className="text-2xl font-serif font-bold text-primary mb-1">Liturgical Objects</h1>
                    <p className="text-sm text-muted-foreground">Manage sacred objects and their descriptions</p>
                  </div>
                  <LiturgicalObjectsTab />
                </Route>
                <Route path="/admin/sacraments">
                  <div className="mb-6">
                    <h1 className="text-2xl font-serif font-bold text-primary mb-1">Sacraments</h1>
                    <p className="text-sm text-muted-foreground">Manage sacramental teachings and content</p>
                  </div>
                  <SacramentsTab />
                </Route>
                <Route path="/admin/saints">
                  <div className="mb-6">
                    <h1 className="text-2xl font-serif font-bold text-primary mb-1">Saints</h1>
                    <p className="text-sm text-muted-foreground">Manage saint biographies and feast days</p>
                  </div>
                  <SaintsTab />
                </Route>
                <Route path="/admin/responses">
                  <div className="mb-6">
                    <h1 className="text-2xl font-serif font-bold text-primary mb-1">Mass Responses</h1>
                    <p className="text-sm text-muted-foreground">Manage liturgical responses and phrases</p>
                  </div>
                  <MassResponsesTab />
                </Route>
                <Route path="/admin/users">
                  <div className="mb-6">
                    <h1 className="text-2xl font-serif font-bold text-primary mb-1">User Management</h1>
                    <p className="text-sm text-muted-foreground">Manage user accounts and permissions</p>
                  </div>
                  <UsersTab />
                </Route>
                <Route path="/admin">
                  <Redirect to="/admin/mass-parts" />
                </Route>
              </Switch>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
