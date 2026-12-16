"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DynamicMainForm from "@/app/dynamic_form_components/DynamicMainForm";
import {
  sampleCheckboxListOptionsByField,
  sampleComponentFormsByKey,
  sampleDropdownOptionsByField,
  sampleDynamicFormPayload,
  sampleListViewColumnsByField,
  sampleListViewRowsByField,
  sampleProgressBarValuesByField,
  sampleRadioButtonOptionsByField,
} from "@/app/dynamic_form_components/mockFormConfig";
import { toDynamicFormDefinition } from "@/app/dynamic_form_components/types";

function resolveSocketUrl() {
  if (process.env.NEXT_PUBLIC_WS_URL) {
    return process.env.NEXT_PUBLIC_WS_URL;
  }

  const backendContext = process.env.NEXT_PUBLIC_BACKEND_CONTEXT || "/GenericWebService";
  const normalizedContext = backendContext.startsWith("/")
    ? backendContext.replace(/\/$/, "")
    : `/${backendContext.replace(/\/$/, "")}`;

  if (globalThis.window === undefined) {
    return `ws://localhost:8080${normalizedContext}/api/sys_web_socket`;
  }

  const protocol = globalThis.window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${globalThis.window.location.host}${normalizedContext}/api/sys_web_socket`;
}

function resolveApiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    return `${process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, "")}${normalizedPath}`;
  }

  const backendContext = process.env.NEXT_PUBLIC_BACKEND_CONTEXT || "";
  const normalizedContext = backendContext.startsWith("/")
    ? backendContext.replace(/\/$/, "")
    : `/${backendContext.replace(/\/$/, "")}`;

  if (globalThis.window === undefined) {
    return `http://localhost:3002${normalizedContext}${normalizedPath}`;
  }

  return `${globalThis.window.location.origin}${normalizedContext}${normalizedPath}`;
}

function getEntryClassName(kind) {
  if (kind === "chat") {
    return "bg-cyan-50 text-slate-900";
  }

  if (kind === "error") {
    return "bg-rose-50 text-rose-900";
  }

  return "bg-slate-100 text-slate-700";
}

function formatTimestamp(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));
}

function flattenImportedJson(value, out, path = "") {
  if (value === null || value === undefined) {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      const nextPath = path ? `${path}[${index}]` : `[${index}]`;
      flattenImportedJson(entry, out, nextPath);
    });
    return;
  }

  if (typeof value === "object") {
    Object.entries(value).forEach(([key, entry]) => {
      const nextPath = path ? `${path}.${key}` : key;
      flattenImportedJson(entry, out, nextPath);
    });
    return;
  }

  if (path) {
    out[path] = value;
  }
}

function parseDynamicFormImportJson(jsonText) {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== "object") {
      return {
        error: "Imported JSON must be an object.",
      };
    }

    const flattened = {};
    flattenImportedJson(parsed, flattened);

    return {
      values: flattened,
      error: "",
    };
  } catch {
    return {
      error: "Invalid JSON format. Please check your input.",
    };
  }
}

export default function WebservicePage() {
  const socketRef = useRef(null);
  const [name, setName] = useState("PETER");
  const [message, setMessage] = useState("");
  const [nonCredResult, setNonCredResult] = useState("");
  const [nonCredLoading, setNonCredLoading] = useState(false);
  const [retrieveResult, setRetrieveResult] = useState("");
  const [retrieveLoading, setRetrieveLoading] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("disconnected");
  const [joined, setJoined] = useState(false);
  const [socketUrl, setSocketUrl] = useState(resolveSocketUrl);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginUsername, setLoginUsername] = useState("admin");
  const [loginPassword, setLoginPassword] = useState("password");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [authSession, setAuthSession] = useState(null);
  const [dynamicFormSubmitResult, setDynamicFormSubmitResult] = useState("");
  const [dynamicImportJsonText, setDynamicImportJsonText] = useState("");
  const [dynamicImportError, setDynamicImportError] = useState("");
  const [dynamicFormValues, setDynamicFormValues] = useState({});

  const dynamicFormDefinition = useMemo(
    () => toDynamicFormDefinition(sampleDynamicFormPayload),
    []
  );

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  function appendMessage(entry) {
    setMessages((current) => [...current, entry]);
  }

  function handleServerEvent(event) {
    if (event.type === "ONLINE_USERS") {
      setOnlineUsers(Array.isArray(event.onlineUsers) ? event.onlineUsers : []);
      return;
    }

    if (event.type === "CHAT_MESSAGE") {
      appendMessage({
        kind: "chat",
        name: event.name,
        message: event.message,
        timestamp: event.timestamp,
      });
      return;
    }

    appendMessage({
      kind: event.type === "ERROR" ? "error" : "system",
      name: event.name,
      message: event.message,
      timestamp: event.timestamp,
    });
  }

  function sendPayload(payload) {
    if (socketRef.current?.readyState !== WebSocket.OPEN) {
      appendMessage({
        kind: "error",
        message: "Socket is not connected",
        timestamp: new Date().toISOString(),
      });
      return false;
    }

    socketRef.current.send(JSON.stringify(payload));
    return true;
  }

  function connectChat() {
    if (!name.trim()) {
      appendMessage({
        kind: "error",
        message: "Enter a name before connecting",
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      sendPayload({ name: name.trim(), TYPE: "ADD_CHAT", MESSAGE: "START CHAT" });
      setJoined(true);
      return;
    }

    const targetUrl = socketUrl.trim();
    if (!targetUrl) {
      appendMessage({
        kind: "error",
        message: "WebSocket URL cannot be empty",
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const socket = new WebSocket(targetUrl);
    socketRef.current = socket;
    setStatus("connecting");

    socket.onopen = () => {
      setStatus("connected");
      const didSend = sendPayload({ name: name.trim(), TYPE: "ADD_CHAT", MESSAGE: "START CHAT" });
      setJoined(didSend);
    };

    socket.onmessage = (incoming) => {
      try {
        handleServerEvent(JSON.parse(incoming.data));
      } catch {
        appendMessage({
          kind: "error",
          message: "Received unreadable websocket message",
          timestamp: new Date().toISOString(),
        });
      }
    };

    socket.onerror = () => {
      setStatus("error");
      appendMessage({
        kind: "error",
        message: "Unable to connect to websocket backend",
        timestamp: new Date().toISOString(),
      });
    };

    socket.onclose = () => {
      setStatus("disconnected");
      setJoined(false);
      setOnlineUsers([]);
    };
  }

  function sendChatMessage(event) {
    event.preventDefault();
    if (!message.trim()) {
      return;
    }

    const didSend = sendPayload({ name: name.trim(), TYPE: "ADD_CHAT", MESSAGE: message.trim() });
    if (didSend) {
      setMessage("");
      setJoined(true);
    }
  }

  function disconnectChat() {
    socketRef.current?.close();
    socketRef.current = null;
  }

  async function callRetrieveNonCred() {

    const payload = {
      FUNC_LANG: "EN",
      FUNC_TYPE: "REG",
      FUNC_EXEC: "SAVE",
      FUNC_DATA: {
        USERNAME: "PETER",
        AGE: 12,
      },
    };

    setNonCredLoading(true);
    setNonCredResult("");

    try {
      const response = await fetch(resolveApiUrl("/api/dal/retrieve_non_cred"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      if (!response.ok) {
        setNonCredResult(`HTTP ${response.status}: ${text}`);
        return;
      }

      setNonCredResult(text || "(empty response)");
    } catch (error) {
      setNonCredResult(error instanceof Error ? error.message : "Request failed");
    } finally {
      setNonCredLoading(false);
    }
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();

    if (!loginUsername.trim() || !loginPassword) {
      setLoginError("Enter both username and password.");
      return;
    }

    setLoginLoading(true);
    setLoginError("");

    try {
      const response = await fetch(resolveApiUrl("/api/auth/login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: loginUsername.trim(),
          password: loginPassword,
        }),
      });

      const data = await response.json().catch(() => null);
      const token = data?.token;

      if (!response.ok || !token) {
        const statusSuffix = response.ok ? "" : ` (HTTP ${response.status})`;
        setAuthSession(null);
        setRetrieveResult("");
        setLoginError(`Login failed${statusSuffix}.`);
        return;
      }

      setAuthSession({
        username: loginUsername.trim(),
        token,
      });
      setShowLoginModal(false);
      setRetrieveResult("");
      setLoginPassword("");
    } catch (error) {
      setAuthSession(null);
      setRetrieveResult("");
      setLoginError(error instanceof Error ? error.message : "Login request failed");
    } finally {
      setLoginLoading(false);
    }
  }

  async function callRetrieve() {
    if (!authSession) {
      return;
    }

    const payload = {
      FUNC_USER_ID: authSession.username,
      FUNC_TOKEN: authSession.token,
      FUNC_LANG: "EN",
      FUNC_TYPE: "REG",
      FUNC_EXEC: "SAVE",
      FUNC_DATA: {
        USERNAME: authSession.username,
        AGE: 12,
      },
    };

    setRetrieveLoading(true);
    setRetrieveResult("");

    try {
      const response = await fetch(resolveApiUrl("/api/dal/retrieve"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authSession.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      if (!response.ok) {
        setRetrieveResult(`HTTP ${response.status}: ${text}`);
        return;
      }

      setRetrieveResult(text || "(empty response)");
    } catch (error) {
      setRetrieveResult(error instanceof Error ? error.message : "Request failed");
    } finally {
      setRetrieveLoading(false);
    }
  }

  function handleDynamicFormImportJson() {
    const result = parseDynamicFormImportJson(dynamicImportJsonText);
    setDynamicImportError(result.error || "");
    setDynamicFormValues((previous) => result.values ?? previous);
  }

  const statusLabel = {
    connected: "Connected",
    connecting: "Connecting",
    disconnected: "Disconnected",
    error: "Connection Error",
  }[status];

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#0c1722,_#12283e_40%,_#f3efe4_40%,_#f3efe4)] px-4 py-8 text-slate-950 md:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] bg-slate-950 px-6 py-8 text-white shadow-2xl shadow-slate-950/30 md:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">api/sys_web_socket</p>
              <h1 className="mt-2 text-3xl font-semibold md:text-5xl">Basic web chat over websocket JSON</h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
                Connect with one JSON payload format, display currently online people, and stream live chat messages from the backend webservice.
              </p>
              <p className="mt-2 max-w-3xl text-xs leading-6 text-cyan-100/90 md:text-sm">
                WildFly default example: ws://localhost:8080/GenericWebService/api/sys_web_socket
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <button
                type="button"
                onClick={() => {
                  setLoginError("");
                  setShowLoginModal(true);
                }}
                className="rounded-full border border-cyan-300/40 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-400/20"
              >
                {authSession ? `Logged in as ${authSession.username}` : "Login"}
              </button>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-200">
                <div>Status: <span className="font-semibold text-white">{statusLabel}</span></div>
                <div className="mt-2 break-all font-mono text-xs text-cyan-200">{socketUrl}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
          <aside className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-900/10">
            <h2 className="text-xl font-semibold">Join Chat</h2>
            <label htmlFor="chat-display-name" className="mt-5 block text-sm font-medium text-slate-600">Display name</label>
            <input
              id="chat-display-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none ring-0 transition focus:border-cyan-500"
              placeholder="PETER"
            />

            <label htmlFor="chat-socket-url" className="mt-5 block text-sm font-medium text-slate-600">WebSocket URL</label>
            <input
              id="chat-socket-url"
              value={socketUrl}
              onChange={(event) => setSocketUrl(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm outline-none ring-0 transition focus:border-cyan-500"
              placeholder="ws://localhost:8080/GenericWebService/api/sys_web_socket"
            />

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={connectChat}
                className="rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
              >
                {status === "connected" ? "Send START CHAT" : "Connect Chat"}
              </button>
              <button
                type="button"
                onClick={disconnectChat}
                className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-500"
              >
                Disconnect
              </button>
            </div>

            <div className="mt-8 rounded-[1.5rem] bg-slate-100 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Request JSON</h3>
              <pre className="mt-3 overflow-x-auto text-sm leading-7 text-slate-800">
{`{
  "name": "${name || "PETER"}",
  "TYPE": "ADD_CHAT",
  "MESSAGE": "START CHAT"
}`}
              </pre>
            </div>

            <div className="mt-8 rounded-[1.5rem] border border-slate-200 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Online People</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {onlineUsers.length === 0 ? (
                  <span className="text-sm text-slate-500">No one is online yet.</span>
                ) : (
                  onlineUsers.map((user) => (
                    <span
                      key={user}
                      className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-900"
                    >
                      {user}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="mt-8 rounded-[1.5rem] border border-slate-200 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">retrieve_non_cred Test</h3>
              <pre className="mt-3 overflow-x-auto rounded-2xl bg-slate-100 p-3 text-xs leading-6 text-slate-800">{`{
  "FUNC_LANG":"EN",
  "FUNC_TYPE":"REG",
  "FUNC_EXEC":"SAVE",
  "FUNC_DATA":{"USERNAME":"PETER","AGE":12}
}`}</pre>
              <button
                type="button"
                onClick={callRetrieveNonCred}
                disabled={nonCredLoading}
                className="mt-4 rounded-full bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-amber-300"
              >
                {nonCredLoading ? "Posting..." : "Call /retrieve_non_cred"}
              </button>
              {authSession ? (
                <button
                  type="button"
                  onClick={callRetrieve}
                  disabled={retrieveLoading}
                  className="mt-4 ml-0 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300 md:ml-3"
                >
                  {retrieveLoading ? "Retrieving..." : "Call /retrieve"}
                </button>
              ) : null}
              <div className="mt-4 rounded-2xl bg-slate-100 p-3 text-xs leading-6 text-slate-800">
                <div className="font-semibold text-slate-600">Response</div>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">{nonCredResult || "No response yet."}</pre>
              </div>
              {authSession ? (
                <div className="mt-4 rounded-2xl bg-emerald-50 p-3 text-xs leading-6 text-slate-800">
                  <div className="font-semibold text-emerald-700">Authenticated /retrieve Response</div>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">{retrieveResult || "No response yet."}</pre>
                </div>
              ) : null}

              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
                <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Dynamic Form Test</h4>
                <p className="mt-2 text-xs leading-5 text-slate-600">Import JSON data and submit through the dynamic form renderer.</p>

                <textarea
                  value={dynamicImportJsonText}
                  onChange={(event) => setDynamicImportJsonText(event.target.value)}
                  rows={8}
                  placeholder={`{
  "FIELD_CREATED_AT": "2026-07-23T15:40",
  "FIELD_AGREE_TERMS": true,
  "FIELD_EMPLOYMENT_TYPE": "FULL_TIME",
  "CONTROL_KEY": "A1,A2",
  "FIELD_ENABLE_NOTIFICATIONS": true,
  "KEY_2": [
    { "FIELD_ADDRESS_TYPE": "HOME", "FIELD_ADDRESS_1": "def" }
  ]
}`}
                  className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs outline-none transition focus:border-cyan-500"
                />

                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDynamicFormImportJson}
                    className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-500 hover:bg-slate-50"
                  >
                    Import JSON
                  </button>
                  {dynamicImportError ? (
                    <p className="text-xs text-rose-700">{dynamicImportError}</p>
                  ) : null}
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <DynamicMainForm
                    title="Dynamic Form Builder Demo"
                    form={dynamicFormDefinition}
                    listViewColumnsByField={sampleListViewColumnsByField}
                    listViewRowsByField={sampleListViewRowsByField}
                    dropdownOptionsByField={sampleDropdownOptionsByField}
                    checkboxListOptionsByField={sampleCheckboxListOptionsByField}
                    radioButtonOptionsByField={sampleRadioButtonOptionsByField}
                    progressBarValuesByField={sampleProgressBarValuesByField}
                    componentFormsByKey={sampleComponentFormsByKey}
                    valueStore={dynamicFormValues}
                    setValueStore={setDynamicFormValues}
                    onSubmit={(values) => {
                      setDynamicFormSubmitResult(JSON.stringify(values, null, 2));
                    }}
                  />
                </div>

                {dynamicFormSubmitResult ? (
                  <div className="mt-4 rounded-2xl bg-slate-100 p-3 text-xs leading-6 text-slate-800">
                    <div className="font-semibold text-slate-600">Dynamic Form Submit Result</div>
                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap">{dynamicFormSubmitResult}</pre>
                  </div>
                ) : null}
              </div>
            </div>
          </aside>

          <section className="rounded-[2rem] bg-[#f8f4eb] p-6 shadow-xl shadow-slate-900/10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Chat Messages</h2>
                <p className="mt-1 text-sm text-slate-600">Use TYPE <span className="font-mono">ADD_CHAT</span> for both joining and sending messages.</p>
              </div>
              {joined ? (
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                  Live
                </span>
              ) : null}
            </div>

            <div className="mt-6 flex min-h-[22rem] flex-col gap-3 rounded-[1.5rem] bg-white p-4 shadow-inner shadow-slate-200/70">
              {messages.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-center text-sm leading-7 text-slate-500">
                  Connect to the websocket, send <span className="mx-1 font-mono">START CHAT</span>, and the message stream will appear here.
                </div>
              ) : (
                messages.map((entry, index) => (
                  <article
                    key={`${entry.timestamp ?? "no-time"}-${index}`}
                    className={`rounded-2xl px-4 py-3 ${getEntryClassName(entry.kind)}`}
                  >
                    <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.18em] text-slate-500">
                      <span>{entry.name || entry.kind}</span>
                      <span>{formatTimestamp(entry.timestamp)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-7">{entry.message}</p>
                  </article>
                ))
              )}
            </div>

            <form onSubmit={sendChatMessage} className="mt-6 flex flex-col gap-3 md:flex-row">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="flex-1 rounded-full border border-slate-300 bg-white px-5 py-4 outline-none transition focus:border-cyan-500"
                placeholder="Type a message to broadcast"
              />
              <button
                type="submit"
                className="rounded-full bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                disabled={status !== "connected" || !name.trim()}
              >
                Send Message
              </button>
            </form>
          </section>
        </section>
      </div>

      {showLoginModal ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 px-4 py-10 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl shadow-slate-950/30">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-cyan-700">Authentication</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">Login</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">Post your username and password to /api/auth/login, then enable the protected retrieve test.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="mt-6">
              <label htmlFor="login-username" className="block text-sm font-medium text-slate-600">Username</label>
              <input
                id="login-username"
                value={loginUsername}
                onChange={(event) => setLoginUsername(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-cyan-500"
                placeholder="admin"
              />

              <label htmlFor="login-password" className="mt-5 block text-sm font-medium text-slate-600">Password</label>
              <input
                id="login-password"
                type="password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-cyan-500"
                placeholder="password"
              />

              {loginError ? (
                <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{loginError}</div>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-cyan-300"
                >
                  {loginLoading ? "Logging in..." : "Login"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-500"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}