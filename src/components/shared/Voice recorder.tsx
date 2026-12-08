import { useState, useRef } from 'react';
import { Mic, Square, Play, Trash2 } from 'lucide-react';

interface Props {
  onSave: (base64Audio: string) => void;
}

export default function VoiceRecorder({ onSave }: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          setAudioUrl(base64data);
        };
        stream.getTracks().forEach(track => track.stop()); // خاموش کردن میکروفون
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      alert('دسترسی به میکروفون داده نشد. لطفاً تنظیمات مرورگر را بررسی کنید.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const saveAudio = () => {
    if (audioUrl) {
      onSave(audioUrl);
      setAudioUrl(null);
    }
  };

  return (
    <div className="card p-3 border border-border bg-surface-2 mt-2">
      <h4 className="text-xs font-bold text-primary mb-2 flex items-center gap-1"><Mic className="w-4 h-4"/> یادداشت صوتی</h4>
      
      {!audioUrl ? (
        <div className="flex items-center gap-2">
          {!isRecording ? (
            <button type="button" onClick={startRecording} className="flex-1 bg-primary/20 text-primary py-2 rounded-xl text-sm font-bold flex justify-center items-center gap-2">
              <Mic className="w-5 h-5" /> شروع ضبط
            </button>
          ) : (
            <button type="button" onClick={stopRecording} className="flex-1 bg-danger/20 text-danger py-2 rounded-xl text-sm font-bold flex justify-center items-center gap-2 animate-pulse">
              <Square className="w-5 h-5" /> توقف و ذخیره
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <audio src={audioUrl} controls className="w-full h-10" />
          <div className="flex gap-2">
            <button type="button" onClick={() => setAudioUrl(null)} className="flex-1 bg-danger/10 text-danger py-2 rounded-lg text-xs flex justify-center items-center gap-1"><Trash2 className="w-4 h-4"/> پاک کردن</button>
            <button type="button" onClick={saveAudio} className="flex-1 bg-success/20 text-success py-2 rounded-lg text-xs flex justify-center items-center gap-1"><Play className="w-4 h-4"/> تایید و ذخیره</button>
          </div>
        </div>
      )}
    </div>
  );
}
