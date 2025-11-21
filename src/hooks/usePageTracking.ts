import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

// Generate or retrieve session ID
const getSessionId = () => {
  let sessionId = sessionStorage.getItem("session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("session_id", sessionId);
  }
  return sessionId;
};

// Get device and browser info
const getDeviceInfo = () => {
  const ua = navigator.userAgent;
  let deviceType = "desktop";
  if (/mobile/i.test(ua)) deviceType = "mobile";
  if (/tablet/i.test(ua)) deviceType = "tablet";
  
  let browser = "unknown";
  if (ua.includes("Chrome")) browser = "Chrome";
  else if (ua.includes("Firefox")) browser = "Firefox";
  else if (ua.includes("Safari")) browser = "Safari";
  else if (ua.includes("Edge")) browser = "Edge";
  
  return { deviceType, browser };
};

export const usePageTracking = () => {
  const location = useLocation();
  const startTimeRef = useRef<number>(Date.now());
  const previousPathRef = useRef<string>("");

  useEffect(() => {
    const trackPageVisit = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const currentTime = Date.now();
      const duration = Math.floor((currentTime - startTimeRef.current) / 1000);

      // Track previous page if exists
      if (previousPathRef.current && duration > 0) {
        const { deviceType, browser } = getDeviceInfo();
        
        await supabase.from("user_analytics").insert({
          user_id: user.id,
          session_id: getSessionId(),
          page_url: previousPathRef.current,
          page_title: document.title,
          visit_duration: duration,
          device_type: deviceType,
          browser: browser,
          referrer: document.referrer || null,
        });
      }

      // Update refs for next page
      previousPathRef.current = location.pathname;
      startTimeRef.current = currentTime;
    };

    trackPageVisit();
  }, [location.pathname]);

  // Track on unmount/page close
  useEffect(() => {
    const handleBeforeUnload = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !previousPathRef.current) return;

      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (duration > 0) {
        const { deviceType, browser } = getDeviceInfo();
        
        await supabase.from("user_analytics").insert({
          user_id: user.id,
          session_id: getSessionId(),
          page_url: previousPathRef.current,
          page_title: document.title,
          visit_duration: duration,
          device_type: deviceType,
          browser: browser,
          referrer: document.referrer || null,
        });
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);
};
