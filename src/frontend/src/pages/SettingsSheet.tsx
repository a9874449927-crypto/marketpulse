import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Principal } from "@icp-sdk/core/principal";
import { Loader2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetUserPreferences,
  useUpdateUserPreferences,
} from "../hooks/useQueries";

const LANGUAGES = [
  { value: "English", label: "English" },
  { value: "Hindi", label: "हिंदी (Hindi)" },
  { value: "Spanish", label: "Español (Spanish)" },
  { value: "French", label: "Français (French)" },
  { value: "German", label: "Deutsch (German)" },
];

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsSheet({ open, onClose }: SettingsSheetProps) {
  const { identity } = useInternetIdentity();
  const { data: savedPrefs } = useGetUserPreferences();
  const { mutate: savePrefs, isPending } = useUpdateUserPreferences();

  const [language, setLanguage] = useState("English");
  const [voiceType, setVoiceType] = useState<"Male" | "Female">("Female");

  useEffect(() => {
    if (savedPrefs) {
      setLanguage(savedPrefs.preferredLanguage || "English");
      setVoiceType((savedPrefs.voiceType as "Male" | "Female") || "Female");
    }
  }, [savedPrefs]);

  const handleSave = () => {
    const prefs = {
      name: savedPrefs?.name ?? "Arpan",
      userId: identity?.getPrincipal() ?? Principal.anonymous(),
      preferredLanguage: language,
      voiceType,
      playbackSpeed: savedPrefs?.playbackSpeed ?? 1.0,
      briefingSchedule: savedPrefs?.briefingSchedule ?? {
        startHour: BigInt(8),
        startMinute: BigInt(30),
        duration: BigInt(15),
        autoStop: true,
      },
    };

    savePrefs(prefs, {
      onSuccess: () => {
        toast.success("Settings saved!");
        onClose();
      },
      onError: () => toast.error("Failed to save settings"),
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            data-ocid="settings.sheet"
            className="absolute bottom-0 left-0 right-0 bg-card rounded-t-3xl z-50 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-foreground">Settings</h2>
              <button
                type="button"
                data-ocid="settings.close_button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-5">
              {/* Language */}
              <div>
                <Label className="text-muted-foreground text-xs uppercase tracking-widest mb-2 block">
                  Language
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger
                    data-ocid="settings.select"
                    className="w-full bg-surface border-border text-foreground rounded-xl"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {LANGUAGES.map((lang) => (
                      <SelectItem
                        key={lang.value}
                        value={lang.value}
                        className="text-foreground"
                      >
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Voice type toggle */}
              <div className="bg-surface rounded-xl p-4 flex items-center justify-between">
                <div>
                  <Label className="text-foreground font-medium">
                    Female Voice
                  </Label>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    Toggle for male voice
                  </p>
                </div>
                <Switch
                  data-ocid="settings.switch"
                  checked={voiceType === "Female"}
                  onCheckedChange={(checked) =>
                    setVoiceType(checked ? "Female" : "Male")
                  }
                />
              </div>

              {/* Version info */}
              <div className="bg-surface rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">Version</span>
                  <span className="text-foreground text-sm font-medium">
                    1.0.0
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-muted-foreground text-sm">
                    Voice Engine
                  </span>
                  <span className="text-foreground text-sm font-medium">
                    Web Speech API
                  </span>
                </div>
              </div>

              <Button
                data-ocid="settings.submit_button"
                onClick={handleSave}
                disabled={isPending}
                className="w-full bg-primary text-white font-semibold py-6 rounded-2xl text-base"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Settings"
                )}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
