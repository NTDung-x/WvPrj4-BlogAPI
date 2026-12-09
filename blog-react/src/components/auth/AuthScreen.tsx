import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from '@/lib/schema';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

type AuthTab = 'login' | 'register';

export function AuthScreen() {
  const [tab, setTab] = useState<AuthTab>('login');
  const { isSubmitting, login, register } = useAuth();

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const handleLogin = async (values: LoginFormValues) => {
    await login(values);
  };

  const handleRegister = async (values: RegisterFormValues) => {
    const ok = await register(values);
    if (ok) {
      // Chuyển sang tab Đăng nhập và điền sẵn email vừa đăng ký
      loginForm.setValue('email', values.email);
      loginForm.setValue('password', '');
      registerForm.reset();
      setTab('login');
    }
  };

  return (
    <div className="min-h-screen bg-surface text-fg flex items-center justify-center p-4">
      <Card className="w-full max-w-105 rounded-xl border border-line bg-bg shadow-lg">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto mb-3 size-11 rounded-xl bg-fg text-bg grid place-items-center text-lg font-bold tracking-tight">
            B
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Blog
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {tab === 'login'
              ? 'Đăng nhập để đọc và chia sẻ bài viết của bạn'
              : 'Tạo tài khoản mới để tham gia cộng đồng'}
          </CardDescription>

          {/* Thanh chuyển đổi 2 tab Đăng nhập / Đăng ký */}
          <div className="mt-4 grid grid-cols-2 rounded-lg bg-surface2 p-1 border border-line">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`py-1.5 text-sm font-medium rounded-md transition ${
                tab === 'login'
                  ? 'bg-bg text-fg shadow-xs'
                  : 'text-muted-foreground hover:text-fg'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`py-1.5 text-sm font-medium rounded-md transition ${
                tab === 'register'
                  ? 'bg-bg text-fg shadow-xs'
                  : 'text-muted-foreground hover:text-fg'
              }`}
            >
              Đăng ký
            </button>
          </div>
        </CardHeader>

        <CardContent>
          {tab === 'login' ? (
            <Form {...loginForm}>
              <form
                onSubmit={loginForm.handleSubmit(handleLogin)}
                className="space-y-4"
              >
                <FormField
                  control={loginForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="ban@example.com"
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••"
                          autoComplete="current-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-10 mt-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  )}
                  Đăng nhập
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...registerForm}>
              <form
                onSubmit={registerForm.handleSubmit(handleRegister)}
                className="space-y-4"
              >
                <FormField
                  control={registerForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên hiển thị</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nguyễn Văn An"
                          autoComplete="name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={registerForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="ban@example.com"
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={registerForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Tối thiểu 6 ký tự"
                          autoComplete="new-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-10 mt-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  )}
                  Tạo tài khoản
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}