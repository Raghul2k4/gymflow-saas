// import { useState } from 'react'
// import useAuthStore from '@/store/authStore'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Label } from '@/components/ui/label'
// import { Loader2 } from 'lucide-react'

// export default function Login() {
//   const [username, setUsername] = useState('')
//   const [password, setPassword] = useState('')
//   const [error, setError] = useState('')
//   const [isLoading, setIsLoading] = useState(false)
//   const { login } = useAuthStore()

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     setError('')
//     setIsLoading(true)

//     try {
//       const user = await login(username, password)
//       if (user.role !== 'admin') {
//         setError('Access denied. Admin only.')
//         localStorage.removeItem('accessToken')
//         localStorage.removeItem('refreshToken')
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || 'Login failed')
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/20 dark:bg-gradient-to-b dark:to-background">
//       <Card className="w-full max-w-md">
//         <CardHeader className="space-y-1">
//           <CardTitle className="text-2xl font-bold text-center">Admin Login</CardTitle>
//           <CardDescription className="text-center">
//             Enter your credentials to access the admin portal
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleSubmit} className="space-y-4">
//             {error && (
//               <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
//                 {error}
//               </div>
//             )}
//             <div className="space-y-2">
//               <Label htmlFor="username">Username</Label>
//               <Input
//                 id="username"
//                 type="text"
//                 placeholder="admin"
//                 value={username}
//                 onChange={(e) => setUsername(e.target.value)}
//                 required
//               />
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="password">Password</Label>
//               <Input
//                 id="password"
//                 type="password"
//                 placeholder="********"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 required
//               />
//             </div>
//             <Button type="submit" className="w-full" disabled={isLoading}>
//               {isLoading ? (
//                 <>
//                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                   Signing in...
//                 </>
//               ) : (
//                 'Sign In'
//               )}
//             </Button>
//           </form>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }