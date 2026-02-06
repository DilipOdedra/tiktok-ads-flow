import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircle, CheckCircle2, Music, Upload, XCircle } from "lucide-react";
import { clsx } from "clsx";

import { Button } from "@/components/ui/button";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { adService } from "@/services/adService";
import { useAuth } from "@/context/AuthContext";

// --- Schema Definition ---
const formSchema = z.object({
    campaignName: z.string().min(3, "Campaign name must be at least 3 characters"),
    objective: z.enum(["TRAFFIC", "CONVERSIONS"], {
        required_error: "Please select an objective",
    }),
    adText: z.string().min(1, "Ad text is required").max(100, "Ad text must not exceed 100 characters"),
    cta: z.string().min(1, "Call to action is required"),
    musicMode: z.enum(["EXISTING", "UPLOAD", "NONE"], {
        required_error: "Please select a music option",
    }),
    musicId: z.string().optional(),
    // We handle file separately or as any, strictly validated via refine
}).superRefine((data, ctx) => {
    // Conditional Logic: No Music only allowed for Traffic
    if (data.musicMode === "NONE" && data.objective === "CONVERSIONS") {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "'No Music' is not allowed for Conversion campaigns",
            path: ["musicMode"],
        });
    }

    // Validate Music ID if Existing mode
    if (data.musicMode === "EXISTING" && (!data.musicId || data.musicId.length < 1)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Music ID is required",
            path: ["musicId"],
        });
    }
});

type FormValues = z.infer<typeof formSchema>;

export function CreateAdPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
    const [isValidatingMusic, setIsValidatingMusic] = useState(false);
    const [musicValidationMsg, setMusicValidationMsg] = useState<{ valid: boolean, msg: string } | null>(null);
    const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
    const { } = useAuth();

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            campaignName: "",
            adText: "",
            cta: "Learn More",
            musicMode: "EXISTING",
        },
    });

    const musicMode = form.watch("musicMode");
    const objective = form.watch("objective");

    // Reset music ID validation when mode changes
    useEffect(() => {
        setMusicValidationMsg(null);
        form.clearErrors("musicId");
    }, [musicMode, form]);

    // Handle Music ID Validation
    const handleValidateMusicId = async () => {
        const id = form.getValues("musicId");
        if (!id) return;

        setIsValidatingMusic(true);
        setMusicValidationMsg(null);
        try {
            const isValid = await adService.validateMusicId(id);
            if (isValid) {
                setMusicValidationMsg({ valid: true, msg: "Music ID confirmed valid." });
                form.clearErrors("musicId");
            } else {
                setMusicValidationMsg({ valid: false, msg: "Invalid Music ID." });
                form.setError("musicId", { message: "Invalid Music ID" });
            }
        } catch (e) {
            setMusicValidationMsg({ valid: false, msg: "Service unavailable." });
        } finally {
            setIsValidatingMusic(false);
        }
    };

    // Handle File Upload
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsValidatingMusic(true);
        try {
            const generatedId = await adService.uploadMusic(file);
            form.setValue("musicId", generatedId);
            setUploadedFileName(file.name);
            setMusicValidationMsg({ valid: true, msg: `Ready: ${generatedId}` });
        } catch (e: any) {
            form.setError("musicId", { message: e.message || "Upload failed" });
            setMusicValidationMsg({ valid: false, msg: "Upload failed" });
        } finally {
            setIsValidatingMusic(false);
        }
    };

    // Submit Handler
    const onSubmit = async (data: FormValues) => {
        setSubmitError(null);
        setSubmitSuccess(false);

        if (data.musicMode === "EXISTING" && !musicValidationMsg?.valid) {
            form.setError("musicId", { message: "Please validate ID first" });
            return;
        }

        setIsSubmitting(true);
        try {
            await adService.createAd(data as any);
            setSubmitSuccess(true);
            window.scrollTo(0, 0);
            form.reset();
            setUploadedFileName(null);
            setMusicValidationMsg(null);
        } catch (error: any) {
            const msg = error.message || "Submission failed.";
            setSubmitError(msg);
            window.scrollTo(0, 0);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-24">
            <div className="flex flex-col gap-2 md:text-center md:items-center">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                    Create New Campaign
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl">
                    Launch your high-impact TikTok ad in minutes. Select your objective to get started.
                </p>
            </div>

            {submitSuccess && (
                <div className="bg-primary/10 border border-primary/20 text-primary p-6 rounded-xl flex items-center gap-4 animate-in zoom-in-95 duration-300">
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-lg">Campaign Created!</h4>
                        <p className="text-primary/80">Your ad is now under review and will go live shortly.</p>
                    </div>
                </div>
            )}

            {submitError && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive p-6 rounded-xl flex items-center gap-4 animate-in shake">
                    <AlertCircle className="h-6 w-6" />
                    <div className="flex-1">
                        <h4 className="font-bold">Submission Failed</h4>
                        <p className="opacity-90">{submitError}</p>
                    </div>
                </div>
            )}

            <Card className="border-border/50 bg-card/50 backdrop-blur-md shadow-2xl shadow-black/40 overflow-hidden ring-1 ring-white/5">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary animate-gradient-x" />

                <CardHeader className="md:px-8 pt-8">
                    <CardTitle className="text-2xl">Campaign Details</CardTitle>
                    <CardDescription className="text-base">
                        Configure your ad parameters and creative assets.
                    </CardDescription>
                </CardHeader>

                <CardContent className="md:px-8 pb-8">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">

                            {/* Campaign Name */}
                            <FormField
                                control={form.control}
                                name="campaignName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-base font-semibold">Campaign Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="e.g. Summer Viral Challenge"
                                                {...field}
                                                className="h-12 bg-secondary/30 border-white/10 focus:border-primary/50 focus:ring-primary/20 transition-all"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Objective - Visual Cards */}
                            <FormField
                                control={form.control}
                                name="objective"
                                render={({ field }) => (
                                    <FormItem className="space-y-4">
                                        <FormLabel className="text-base font-semibold">Objective</FormLabel>
                                        <FormControl>
                                            <RadioGroup
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                                            >
                                                <FormItem>
                                                    <FormControl>
                                                        <RadioGroupItem value="TRAFFIC" className="sr-only" />
                                                    </FormControl>
                                                    <FormLabel className={clsx(
                                                        "flex flex-col items-center justify-center p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-[1.02]",
                                                        field.value === "TRAFFIC"
                                                            ? "border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10"
                                                            : "border-border/50 bg-secondary/20 hover:border-primary/50 hover:bg-secondary/40"
                                                    )}>
                                                        <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center mb-3 text-2xl">🚀</div>
                                                        <span className="font-bold text-lg">Traffic</span>
                                                        <span className="text-sm opacity-70 mt-1">Drive clicks & visits</span>
                                                    </FormLabel>
                                                </FormItem>

                                                <FormItem>
                                                    <FormControl>
                                                        <RadioGroupItem value="CONVERSIONS" className="sr-only" />
                                                    </FormControl>
                                                    <FormLabel className={clsx(
                                                        "flex flex-col items-center justify-center p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-[1.02]",
                                                        field.value === "CONVERSIONS"
                                                            ? "border-accent bg-accent/5 text-accent shadow-lg shadow-accent/10"
                                                            : "border-border/50 bg-secondary/20 hover:border-accent/50 hover:bg-secondary/40"
                                                    )}>
                                                        <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center mb-3 text-2xl">💰</div>
                                                        <span className="font-bold text-lg">Conversions</span>
                                                        <span className="text-sm opacity-70 mt-1">Sales & Leads</span>
                                                    </FormLabel>
                                                </FormItem>
                                            </RadioGroup>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Two Col Grid for Text & CTA on Desktop */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="cta"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-base font-semibold">Call to Action</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="h-12 bg-secondary/30 border-white/10 focus:ring-primary/20">
                                                        <SelectValue placeholder="Select CTA" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {["Learn More", "Shop Now", "Sign Up", "Contact Us", "Apply Now"].map((cta) => (
                                                        <SelectItem key={cta} value={cta}>{cta}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="adText"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 md:col-span-2">
                                            <FormLabel className="text-base font-semibold">Ad Creative Text</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Describe your ad creative..."
                                                    className="resize-none bg-secondary/30 border-white/10 min-h-[100px] focus:border-primary/50 focus:ring-primary/20"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <div className="flex justify-between text-xs mt-2 px-1">
                                                <span className="text-muted-foreground">Catchy hooks work best!</span>
                                                <span className={clsx("font-mono", field.value.length > 100 ? "text-destructive" : "text-muted-foreground")}>
                                                    {field.value.length}/100
                                                </span>
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            {/* Premium Music Section */}
                            <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/20">
                                <div className="p-4 bg-white/5 border-b border-white/5 flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-pink-500/20 text-pink-500">
                                        <Music className="h-5 w-5" />
                                    </div>
                                    <h3 className="text-lg font-bold">Audio & Music</h3>
                                </div>

                                <div className="p-6 md:p-8 space-y-6">
                                    <FormField
                                        control={form.control}
                                        name="musicMode"
                                        render={({ field }) => (
                                            <FormItem className="space-y-4">
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                                                    >
                                                        {[
                                                            { val: "EXISTING", label: "Existing ID", icon: "🎵" },
                                                            { val: "UPLOAD", label: "Upload File", icon: "📤" },
                                                            { val: "NONE", label: "No Music", icon: "🔇", disabled: objective === "CONVERSIONS" }
                                                        ].map((opt) => (
                                                            <FormItem key={opt.val}>
                                                                <FormControl>
                                                                    <RadioGroupItem value={opt.val} disabled={opt.disabled} className="sr-only" />
                                                                </FormControl>
                                                                <FormLabel className={clsx(
                                                                    "flex flex-col items-center justify-center p-4 rounded-xl border border-white/5 cursor-pointer hover:bg-white/5 transition-all text-center h-full",
                                                                    field.value === opt.val ? "bg-white/10 ring-2 ring-primary border-transparent" : "opacity-70",
                                                                    opt.disabled && "opacity-30 cursor-not-allowed hover:bg-transparent"
                                                                )}>
                                                                    <span className="text-2xl mb-2">{opt.icon}</span>
                                                                    <span className="font-semibold text-sm">{opt.label}</span>
                                                                </FormLabel>
                                                            </FormItem>
                                                        ))}
                                                    </RadioGroup>
                                                </FormControl>
                                                {objective === "CONVERSIONS" && <FormDescription className="text-center text-xs text-muted-foreground">Music is required for Conversion campaigns.</FormDescription>}
                                            </FormItem>
                                        )}
                                    />

                                    {/* Conditional Panels */}
                                    <div className="min-h-[140px] relative">
                                        {musicMode === "EXISTING" && (
                                            <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                                                <FormField
                                                    control={form.control}
                                                    name="musicId"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <div className="flex gap-3">
                                                                <div className="flex-1">
                                                                    <FormLabel className="sr-only">Music ID</FormLabel>
                                                                    <FormControl>
                                                                        <Input
                                                                            placeholder="Paste Music ID here (e.g. m_123)"
                                                                            {...field}
                                                                            className="bg-secondary/30 h-12"
                                                                        />
                                                                    </FormControl>
                                                                </div>
                                                                <Button
                                                                    type="button"
                                                                    size="lg"
                                                                    onClick={handleValidateMusicId}
                                                                    disabled={isValidatingMusic || !field.value}
                                                                    className={clsx(musicValidationMsg?.valid ? "bg-green-600 hover:bg-green-700" : "")}
                                                                >
                                                                    {isValidatingMusic ? "Checking..." : musicValidationMsg?.valid ? "Verified" : "Verify"}
                                                                </Button>
                                                            </div>
                                                            {musicValidationMsg && (
                                                                <p className={clsx("text-sm mt-3 flex items-center gap-2", musicValidationMsg.valid ? "text-green-400" : "text-destructive")}>
                                                                    {musicValidationMsg.valid ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                                                                    {musicValidationMsg.msg}
                                                                </p>
                                                            )}
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </div>
                                        )}

                                        {musicMode === "UPLOAD" && (
                                            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                                <div className="border-2 border-dashed border-white/20 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors cursor-pointer relative group">
                                                    <input
                                                        type="file"
                                                        accept="audio/*"
                                                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                                        onChange={handleFileUpload}
                                                        disabled={isValidatingMusic}
                                                    />
                                                    <div className="p-3 rounded-full bg-white/5 group-hover:bg-primary/20 transition-colors mb-3">
                                                        <Upload className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                                                    </div>
                                                    <p className="text-sm font-medium group-hover:text-white transition-colors">
                                                        Drop your audio file here or click to browse
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">MP3, WAV up to 10MB</p>

                                                    {isValidatingMusic && <div className="absolute inset-0 bg-background/80 flex items-center justify-center"><span className="animate-pulse text-primary">Uploading...</span></div>}

                                                    {uploadedFileName && !isValidatingMusic && (
                                                        <div className="absolute inset-0 bg-secondary/90 flex flex-col items-center justify-center text-green-400">
                                                            <CheckCircle2 className="h-8 w-8 mb-2" />
                                                            <p className="font-bold">{uploadedFileName}</p>
                                                            <p className="text-xs text-muted-foreground">Click to replace</p>
                                                        </div>
                                                    )}
                                                </div>
                                                <FormField name="musicId" render={() => <FormMessage className="mt-2 text-center" />} />
                                            </div>
                                        )}

                                        {musicMode === "NONE" && (
                                            <div className="flex flex-col items-center justify-center h-full py-8 text-muted-foreground animate-in text-center">
                                                <p>No background music will be applied to this ad.</p>
                                                <p className="text-xs opacity-50 mt-1">Video audio will be used instead.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-4 border-t border-white/10 mt-8">
                                <Button
                                    variant="ghost"
                                    type="button"
                                    size="lg"
                                    onClick={() => form.reset()}
                                    className="md:px-8"
                                >
                                    Reset Form
                                </Button>
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={isSubmitting || isValidatingMusic}
                                    className="bg-primary text-black hover:bg-primary/90 font-bold md:px-10 h-12 shadow-lg shadow-primary/20"
                                >
                                    {isSubmitting ? (
                                        <span className="flex items-center gap-2">
                                            <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                            Launching...
                                        </span>
                                    ) : (
                                        "Launch Campaign"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
