"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    wxOConfiguration?: {
      orchestrationID: string;
      hostURL: string;
      rootElementID: string;
      deploymentPlatform: string;
      crn: string;
      chatOptions: {
        agentId: string;
      };
    };
    wxoLoader?: {
      init: () => void;
    };
    __wxoInitialized?: boolean;
  }
}

export function WatsonxChatbot() {
  useEffect(() => {
    if (window.__wxoInitialized) return;
    window.__wxoInitialized = true;

    window.wxOConfiguration = {
      orchestrationID:
        "c70f91c04e7d416285f82179284e37f5_55a48df0-264f-473c-9b7f-10fc8e269632",
      hostURL: "https://au-syd.watson-orchestrate.cloud.ibm.com",
      rootElementID: "root",
      deploymentPlatform: "ibmcloud",
      crn: "crn:v1:bluemix:public:watsonx-orchestrate:au-syd:a/c70f91c04e7d416285f82179284e37f5:55a48df0-264f-473c-9b7f-10fc8e269632::",
      chatOptions: {
        agentId: "cdb0c140-34c5-465c-86c1-fe3808d7b569",
      },
    };

    const timer = window.setTimeout(() => {
      const src = `${window.wxOConfiguration?.hostURL}/wxochat/wxoLoader.js?embed=true`;
      if (document.querySelector(`script[src="${src}"]`)) {
        window.wxoLoader?.init();
        return;
      }
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.addEventListener("load", () => {
        window.wxoLoader?.init();
      });
      document.head.appendChild(script);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return <div id="root" />;
}
