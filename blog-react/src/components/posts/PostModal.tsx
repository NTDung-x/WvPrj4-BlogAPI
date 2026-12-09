import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, X } from 'lucide-react';
import { postSchema, type PostFormValues } from '@/lib/schema';
import { useBlogStore } from '@/stores/blogStore';
import { usePostActions } from '@/hooks/usePosts';
import type { Post } from '@/types/blog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

type PostModalProps = {
  open: boolean;
  editPost: Post | null;
  onClose: () => void;
};

export function PostModal({ open, editPost, onClose }: PostModalProps) {
  const isEdit = Boolean(editPost);
  const categories = useBlogStore((state) => state.categories);
  const { isSubmitting, createPost, updatePost } = usePostActions();

  const [tagInput, setTagInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: '',
      content: '',
      published: true,
      categoryId: '',
      tags: [],
    },
  });

  // Đổ dữ liệu khi mở modal ở chế độ Sửa hoặc làm mới ở chế độ Tạo
  useEffect(() => {
    if (!open) return;

    if (editPost) {
      form.reset({
        title: editPost.title,
        content: editPost.content,
        published: editPost.published,
        categoryId: editPost.categoryId ?? '',
        tags: (editPost.tags ?? []).map((t) => t.tag?.name.replace(/^#/, '')),
      });
    } else {
      form.reset({
        title: '',
        content: '',
        published: true,
        categoryId: '',
        tags: [],
      });
    }
    setTagInput('');
  }, [open, editPost, form]);

  const tags = form.watch('tags');

  const handleAddTag = () => {
    const clean = tagInput.trim().replace(/^#+/, '').replace(/\s+/g, '_');
    if (!clean) return;
    if (!tags.includes(clean)) {
      form.setValue('tags', [...tags, clean]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    form.setValue(
      'tags',
      tags.filter((t) => t !== tagToRemove)
    );
  };

//   Chèn cú pháp Markdown vào vị trí con trỏ trong Textarea
//   const applyFormat = (prefix: string, suffix = '') => {
//     const el = textareaRef.current;
//     const currentContent = form.getValues('content');
//     const start = el?.selectionStart ?? currentContent.length;
//     const end = el?.selectionEnd ?? start;

//     const nextContent =
//       currentContent.slice(0, start) +
//       prefix +
//       currentContent.slice(start, end) +
//       suffix +
//       currentContent.slice(end);

//     form.setValue('content', nextContent, { shouldValidate: true });
//     requestAnimationFrame(() => {
//       el?.focus();
//     });
//   };

//   const toolbarItems: [string, ReactNode, string, string][] = [
//     ['Đậm', <b key="b">B</b>, '**', '**'],
//     ['Nghiêng', <i key="i" className="font-serif">I</i>, '*', '*'],
//     ['Tiêu đề', <span key="h" className="font-semibold text-xs">H</span>, '## ', ''],
//     ['Khối mã', <span key="c" className="font-mono text-xs">{'</>'}</span>, '```\n', '\n```'],
//     ['Liên kết', <Link2 key="l" className="size-4" />, '[', '](https://)'],
//     ['Danh sách', <List key="li" className="size-4" />, '- ', ''],
//   ];

  const onSubmit = async (values: PostFormValues) => {
    const payload = {
      title: values.title,
      content: values.content,
      published: values.published,
      categoryId: values.categoryId ? values.categoryId : null,
      tags: values.tags,
    };

    const ok =
      isEdit && editPost
        ? await updatePost(editPost.id, payload)
        : await createPost(payload);

    if (ok) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-200 max-h-[92vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 py-4 border-b border-line">
          <DialogTitle className="text-lg font-semibold tracking-tight">
            {isEdit ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col flex-1 overflow-hidden"
          >
            <div className="p-6 flex flex-col gap-5 overflow-y-auto">
              {/* Tiêu đề */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tiêu đề</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập tiêu đề bài viết..."
                        className="h-12 text-lg font-semibold"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Danh mục & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] gap-5 items-start">
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Danh mục</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/20"
                        >
                          <option value="">Chọn danh mục...</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-2">
                  <label className="text-sm font-medium leading-none">
                    Tags
                  </label>
                  <div className="min-h-10 w-full rounded-md border border-input bg-background px-3 py-1.5 flex flex-wrap gap-1.5 items-center focus-within:ring-2 focus-within:ring-ring/20">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 text-xs rounded-full border border-line bg-surface2 pl-2.5 pr-1 py-0.5"
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(t)}
                          className="size-4 grid place-items-center rounded-full text-muted-foreground hover:bg-line hover:text-fg"
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                    <input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          handleAddTag();
                        } else if (
                          e.key === 'Backspace' &&
                          !tagInput &&
                          tags.length > 0
                        ) {
                          handleRemoveTag(tags[tags.length - 1]);
                        }
                      }}
                      placeholder="Nhập tag + Enter. VD: tag mới -> #tag_moi ..."
                      className="flex-1 min-w-32 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
              </div>

              {/* Nội dung + Thanh công cụ Markdown */}
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nội dung</FormLabel>
                    <div className="rounded-md border border-input overflow-hidden focus-within:ring-2 focus-within:ring-ring/20">
                      {/* <div className="flex items-center gap-0.5 p-1.5 border-b border-line bg-surface">
                        {toolbarItems.map(([label, icon, prefix, suffix]) => (
                          <button
                            key={label}
                            type="button"
                            title={label}
                            aria-label={label}
                            onClick={() => applyFormat(prefix, suffix)}
                            className="size-8 grid place-items-center rounded-md text-muted-foreground hover:bg-surface2 hover:text-fg transition"
                          >
                            {icon}
                          </button>
                        ))}
                      </div> */}

                      <FormControl>
                        <Textarea
                          placeholder="Viết nội dung bài viết của bạn tại đây..."
                          className="min-h-60 border-0 rounded-none shadow-none focus-visible:ring-0 resize-y p-4 text-sm leading-6"
                          {...field}
                          ref={(el) => {
                            field.ref(el);
                            textareaRef.current = el;
                          }}
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="flex justify-end gap-3 px-6 py-5 border-t border-line">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="h-11 px-6 text-base"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 px-6 text-base"
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                )}
                {isEdit ? 'Lưu thay đổi' : 'Đăng bài'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}