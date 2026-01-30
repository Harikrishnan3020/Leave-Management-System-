/**
 * Login Page
 * Handles user authentication via roll number
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Lock, User } from "lucide-react";

export default function Login() {
    const [rollNo, setRollNo] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toast } = useToast();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!rollNo.trim()) {
            toast({
                title: "Roll Number Required",
                description: "Please enter your roll number to continue.",
                variant: "destructive",
            });
            return;
        }

        try {
            setLoading(true);
            const response = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    roll_no: rollNo.trim().toLowerCase(),
                }),
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || "Login failed");
            }

            // Store user info in localStorage
            localStorage.setItem("user", JSON.stringify(data.user));
            localStorage.setItem("isAuthenticated", "true");

            toast({
                title: "Login Successful",
                description: `Welcome back, ${data.user.name}!`,
            });

            // Navigate to dashboard
            navigate("/");
        } catch (error) {
            toast({
                title: "Login Failed",
                description: error instanceof Error ? error.message : "Invalid roll number",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
            {/* Decorative Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Login Card */}
                <div className="bg-card/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-border/50 overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-8 text-center">
                        <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-white/20">
                            <GraduationCap className="h-10 w-10" />
                        </div>
                        <h1 className="text-3xl font-bold mb-2">College Portal</h1>
                        <p className="text-primary-foreground/80 text-sm">
                            Leave Management System
                        </p>
                    </div>

                    {/* Form */}
                    <div className="p-8">
                        <h2 className="text-2xl font-semibold text-foreground mb-6 text-center">
                            Student Login
                        </h2>

                        <form onSubmit={handleLogin} className="space-y-6">
                            {/* Roll Number Input */}
                            <div className="space-y-2">
                                <Label htmlFor="rollNo" className="text-sm font-medium">
                                    Roll Number
                                </Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        id="rollNo"
                                        type="text"
                                        placeholder="e.g., 24uam101"
                                        value={rollNo}
                                        onChange={(e) => setRollNo(e.target.value)}
                                        className="pl-10 h-12 text-base"
                                        disabled={loading}
                                        autoFocus
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Enter your college roll number (24uam101 - 24uam165)
                                </p>
                            </div>

                            {/* Login Button */}
                            <Button
                                type="submit"
                                className="w-full h-12 text-base font-semibold"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent"></div>
                                        Logging in...
                                    </>
                                ) : (
                                    <>
                                        <Lock className="mr-2 h-5 w-5" />
                                        Login to Portal
                                    </>
                                )}
                            </Button>
                        </form>

                        {/* Info Section */}
                        <div className="mt-8 p-4 bg-accent/30 rounded-lg border border-border/50">
                            <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                                <GraduationCap className="h-4 w-4" />
                                For Students
                            </h3>
                            <ul className="text-xs text-muted-foreground space-y-1">
                                <li>• Use your college roll number to login</li>
                                <li>• Apply for leaves and track your requests</li>
                                <li>• View your leave balance and history</li>
                            </ul>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="bg-muted/30 px-8 py-4 text-center border-t border-border/50">
                        <p className="text-xs text-muted-foreground">
                            Need help? Contact your administrator
                        </p>
                    </div>
                </div>

                {/* Additional Info */}
                <p className="text-center text-sm text-muted-foreground mt-6">
                    © 2026 College Leave Management System
                </p>
            </div>
        </div>
    );
}
