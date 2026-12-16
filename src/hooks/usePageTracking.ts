import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getCookiePreferences, hasGivenConsent } from "@/components/CookieConsent";
import { Capacitor } from "@capacitor/core";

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

// Check if analytics tracking is allowed
const checkAnalyticsAllowed = (): boolean => {
  try {
    // Disable tracking completely on iOS native to avoid cookie/tracking prompts
    if (Capacitor.getPlatform() === "ios") {
      return false;
    }
    if (!hasGivenConsent()) return false;
    const prefs = getCookiePreferences();
    return prefs?.analytics === true;
  } catch {
    return false;
  }
};

export const usePageTracking = () => {
  const location = useLocation();
  const startTimeRef = useRef<number>(Date.now());
  const previousPathRef = useRef<string>("");
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  // Check analytics consent on mount
  useEffect(() => {
    setAnalyticsEnabled(checkAnalyticsAllowed());
  }, []);

  // Listen for cookie consent changes
  useEffect(() => {
    const handleConsentUpdate = () => {
      setAnalyticsEnabled(checkAnalyticsAllowed());
    };

    window.addEventListener("cookieConsentUpdated", handleConsentUpdate);
    return () => window.removeEventListener("cookieConsentUpdated", handleConsentUpdate);
  }, []);

  const trackPage = useCallback(async (pagePath: string, duration: number) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { deviceType, browser } = getDeviceInfo();
    
    await supabase.from("user_analytics").insert({
      user_id: user.id,
      session_id: getSessionId(),
      page_url: pagePath,
      page_title: document.title,
      visit_duration: duration,
      device_type: deviceType,
      browser: browser,
      referrer: document.referrer || null,
    });
  }, []);

  useEffect(() => {
    // Only track if user has consented to analytics
    if (!analyticsEnabled) return;

    const currentTime = Date.now();
    const duration = Math.floor((currentTime - startTimeRef.current) / 1000);

    // Track previous page if exists
    if (previousPathRef.current && duration > 0) {
      trackPage(previousPathRef.current, duration);
    }

    // Update refs for next page
    previousPathRef.current = location.pathname;
    startTimeRef.current = currentTime;
  }, [location.pathname, analyticsEnabled, trackPage]);

  // Track on unmount/page close
  useEffect(() => {
    if (!analyticsEnabled) return;

    const handleBeforeUnload = () => {
      if (!previousPathRef.current) return;

      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (duration > 0) {
        trackPage(previousPathRef.current, duration);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [analyticsEnabled, trackPage]);
};
