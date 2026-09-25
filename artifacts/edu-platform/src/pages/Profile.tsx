import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useGetMe, useUpdateUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import Layout from "@/components/Layout";
import { User, Save, CheckCircle } from "lucide-react";

export default function Profile() {
  const { user: authUser } = useAuth();
  const { data: user, refetch } = useGetMe({ query: { enabled: !!authUser } });
  const [form, setForm] = useState({ name: "", nameAr: "", phone: "", bio: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name ?? "", nameAr: user.nameAr ?? "", phone: user.phone ?? "", bio: user.bio ?? "" });
    }
  }, [user]);

  const updateMutation = useUpdateUser({
    mutation: {
      onSuccess: () => {
        setSaved(true);
        refetch();
        setTimeout(() => setSaved(false), 3000);
      },
    },
  });

  const handleSave = () => {
    if (!user) return;
    updateMutation.mutate({ id: user.id, data: { name: form.name, nameAr: form.nameAr || undefined, phone: form.phone || undefined, bio: form.bio || undefined } });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Profile</h1>
          <p className="text-muted-foreground" dir="rtl">الملف الشخصي</p>
        </div>

        <Card className="border-border mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-3xl font-extrabold text-primary">{(user?.name ?? "?").charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{user?.name}</h2>
                {user?.nameAr && <p className="text-muted-foreground" dir="rtl">{user.nameAr}</p>}
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="secondary" className="capitalize">{user?.role}</Badge>
                  {user?.gradeLevel && <Badge variant="outline">{user.gradeLevel}</Badge>}
                  {user?.subject && <Badge variant="outline">{user.subject}</Badge>}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{user?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Edit Profile</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name (English)</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Full Name (Arabic)</Label>
                <Input value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} dir="rtl" placeholder="الاسم بالعربية" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+20 1XX XXX XXXX" />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={4} placeholder="Tell us about yourself..." />
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleSave} disabled={updateMutation.isPending} className="font-semibold">
                <Save className="w-4 h-4 mr-2" />
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
              {saved && (
                <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
                  <CheckCircle className="w-4 h-4" /> Saved!
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
