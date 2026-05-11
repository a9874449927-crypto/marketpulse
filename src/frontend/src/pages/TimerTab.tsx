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
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetUserPreferences,
  useUpdateUserPreferences,
} from "../hooks/useQueries";

export default function TimerTab() {
  const { identity } = useInternetIdentity();
  const { data: savedPrefs } = useGetUserPreferences();
  const { mutate: savePrefs, isPending } = useUpdateUserPreferences();

  const [hour, setHour] = useState("08");
  const [minute, setMinute] = useState("30");
  const [ampm, setAmpm] = useState("AM");
  const [duration, setDuration] = useState("15");
  const [autoStop, setAutoStop] = useState(true);
  const [voiceType, setVoiceType] = useState("Female");
  const [speed, setSpeed] = useState("1.0");

  // Load saved prefs
  useEffect(() => {
    if (savedPrefs) {
      const h = Number(savedPrefs.briefingSchedule.startHour);
      const m = Number(savedPrefs.briefingSchedule.startMinute);
      setHour(
        h > 12 ? String(h - 12).padStart(2, "0") : String(h).padStart(2, "0"),
      );
      setMinute(String(m).padStart(2, "0"));
      setAmpm(h >= 12 ? "PM" : "AM");
      setDuration(String(savedPrefs.briefingSchedule.duration));
      setAutoStop(savedPrefs.briefingSchedule.autoStop);
      setVoiceType(savedPrefs.voiceType || "Female");
      setSpeed(String(savedPrefs.playbackSpeed) || "1.0");
    }
  }, [savedPrefs]);

  const handleSave = () => {
    let h = Number.parseInt(hour, 10);
    if (ampm === "PM" && h !== 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;

    const prefs = {
      name: savedPrefs?.name ?? "Arpan",
      userId: identity?.getPrincipal() ?? Principal.anonymous(),
      preferredLanguage: savedPrefs?.preferredLanguage ?? "English",
      voiceType,
      playbackSpeed: Number.parseFloat(speed),
      briefingSchedule: {
        startHour: BigInt(h),
        startMinute: BigInt(Number.parseInt(minute, 10)),
        duration: BigInt(Number.parseInt(duration, 10)),
        autoStop,
      },
    };

    savePrefs(prefs, {
      onSuccess: () => toast.success("Schedule saved!"),
      onError: () => toast.error("Failed to save schedule"),
    });
  };

  const hours = Array.from({ length: 12 }, (_, i) =>
    String(i + 1).padStart(2, "0"),
  );
  const minutes = ["00", "15", "30", "45"];

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-12 pb-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-lg">M</span>
          </div>
          <span className="text-foreground font-semibold text-lg tracking-tight">
            arketPulse
          </span>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-5 flex flex-col gap-6"
      >
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Morning Auto Briefing
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Set your daily market briefing schedule
          </p>
        </div>

        {/* Start Time */}
        <div className="bg-card rounded-2xl p-4">
          <Label className="text-muted-foreground text-xs uppercase tracking-widest mb-3 block">
            Start Time
          </Label>
          <div className="flex items-center gap-3">
            <Select value={hour} onValueChange={setHour}>
              <SelectTrigger
                data-ocid="timer.select"
                className="w-20 bg-surface border-border text-foreground text-2xl font-bold text-center h-14 rounded-xl"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {hours.map((h) => (
                  <SelectItem key={h} value={h} className="text-foreground">
                    {h}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span className="text-2xl font-bold text-foreground">:</span>

            <Select value={minute} onValueChange={setMinute}>
              <SelectTrigger className="w-20 bg-surface border-border text-foreground text-2xl font-bold text-center h-14 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {minutes.map((m) => (
                  <SelectItem key={m} value={m} className="text-foreground">
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={ampm} onValueChange={setAmpm}>
              <SelectTrigger className="w-20 bg-surface border-border text-foreground font-semibold h-14 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="AM" className="text-foreground">
                  AM
                </SelectItem>
                <SelectItem value="PM" className="text-foreground">
                  PM
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Duration */}
        <div className="bg-card rounded-2xl p-4">
          <Label className="text-muted-foreground text-xs uppercase tracking-widest mb-3 block">
            Duration
          </Label>
          <Select value={duration} onValueChange={setDuration}>
            <SelectTrigger className="w-full bg-surface border-border text-foreground rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {["5", "10", "15", "30"].map((d) => (
                <SelectItem key={d} value={d} className="text-foreground">
                  {d} min
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Auto Stop */}
        <div className="bg-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <Label className="text-foreground font-medium">Auto Stop</Label>
            <p className="text-muted-foreground text-xs mt-0.5">
              Stop briefing after duration
            </p>
          </div>
          <Switch
            data-ocid="timer.switch"
            checked={autoStop}
            onCheckedChange={setAutoStop}
          />
        </div>

        {/* Voice Type */}
        <div className="bg-card rounded-2xl p-4">
          <Label className="text-muted-foreground text-xs uppercase tracking-widest mb-3 block">
            Voice Type
          </Label>
          <Select value={voiceType} onValueChange={setVoiceType}>
            <SelectTrigger className="w-full bg-surface border-border text-foreground rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="Female" className="text-foreground">
                Female
              </SelectItem>
              <SelectItem value="Male" className="text-foreground">
                Male
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Speed */}
        <div className="bg-card rounded-2xl p-4">
          <Label className="text-muted-foreground text-xs uppercase tracking-widest mb-3 block">
            Playback Speed
          </Label>
          <div className="flex gap-2">
            {["1.0", "1.5", "2.0"].map((s) => (
              <button
                type="button"
                key={s}
                data-ocid={"timer.toggle"}
                onClick={() => setSpeed(s)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  speed === s
                    ? "bg-primary text-white"
                    : "bg-surface text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Save button */}
        <Button
          data-ocid="timer.submit_button"
          onClick={handleSave}
          disabled={isPending}
          className="w-full bg-primary text-white font-semibold py-6 rounded-2xl text-base hover:opacity-90 transition-opacity"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            "Save Schedule"
          )}
        </Button>
      </motion.div>
    </div>
  );
}
