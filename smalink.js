/* ============================================================
   SMA Link Actions
   ============================================================ */

window.smalinkActions = function () {
    try {

        /* 12/9: opened from the Email Manager (#emparts= part numbers, #emlib = a product link) - go straight to the Email Library tool */
        if (/(^|\.)smalink\.com$/i.test(location.hostname) && /#(emparts=|emlib\b)/.test(location.hash || "")) {
            if (/#emlib\b/.test(location.hash)) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
            var __ec = document.createElement("script"); __ec.src = "https://wildref.us/tools/email-capture.js?" + Date.now();
            (document.body || document.head).appendChild(__ec);
            return;
        }

        /* ── Ensure mobile viewport is set (some SMA pages omit this) ── */
        (function () {
            var vm = document.querySelector("meta[name=viewport]");
            if (!vm) {
                vm = document.createElement("meta");
                vm.name = "viewport";
                document.head.appendChild(vm);
            }
            if ((vm.content || "").indexOf("width=device-width") === -1) {
                vm.content = "width=device-width, initial-scale=1, maximum-scale=1";
            }
        })();

        /* ── Keep our popups readable on dark-mode sites ──
           Popups are white, so give them dark text and light form
           controls instead of inheriting the site's light text.
           Colors set inline in this script still win. */
        (function () {
            if (document.getElementById("__sma_light_css__")) return;
            var R = "html body .__sma_ui.__sma_ui.__sma_ui";
            var st = document.createElement("style");
            st.id = "__sma_light_css__";
            st.textContent =
                R + "{color:#222;color-scheme:light}" +
                R + " :where(div,span,p,label,b,strong,i,em,small,u,li,ul,ol,table,thead,tbody,tr,td,th," +
                    "h1,h2,h3,h4,h5,h6,pre,code,button,summary,details){color:inherit}" +
                R + " :where(input,select,textarea,option){color:#222;background-color:#fff}" +
                R + " ::placeholder{color:#888}";
            document.head.appendChild(st);
            function tag(n) {
                if (n.nodeType === 1 && n.style &&
                    (n.style.position === "fixed" || n.style.position === "absolute")) {
                    n.classList.add("__sma_ui");
                }
            }
            new MutationObserver(function (muts) {
                muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, tag); });
            }).observe(document.body, { childList: true });
        })();
        /* ============================================================
           CONFIG  —  edit this block only
        ============================================================ */
        var CFG = {
            version:  "P9.7",
            buyerMap: {
                "Eli Lee": "elijah.lee@smalink.com"
                /* add more exceptions here:
                   "First Last": "custom@smalink.com"  */
            }
        };

        /* ============================================================
           PAGE DETECTION
        ============================================================ */
        var PAGE = (function () {
            var u = location.href.toLowerCase();
            return {
                isOrder:      u.indexOf("orderdetails.aspx")     > -1,
                isInvoice:    u.indexOf("invoicedetails.aspx")   > -1,
                isItem:       u.indexOf("itemlookup.aspx")       > -1,
                isItemDetail: u.indexOf("itemdetail.aspx")       > -1,
                isRemote:     u.indexOf("remoteorderform.aspx")  > -1,
                isLiterature: u.indexOf("smalink.com/documents") > -1,
                isNewsletterProduct: u.indexOf("smalink.com") > -1 &&
                                     u.indexOf("wc.smalink") === -1,
                isShoppingCart: u.indexOf("smalink.com/shoppingcart") > -1,
                isSmalinkItem: u.indexOf("smalink.com/p/") > -1
            };
        })();

        /* ============================================================
           UTILITY
        ============================================================ */

        function money(s) {
            s = String(s || "").replace(/[^0-9.\-]/g, "");
            var n = parseFloat(s);
            return isNaN(n) ? 0 : n;
        }

        function pN(s) {
            return parseFloat(String(s).replace(/[^0-9.-]+/g, "")) || 0;
        }

        function txt(el) {
            return el ? (el.innerText || el.textContent || "").trim() : "";
        }

        function qs(sel, root) {
            return (root || document).querySelector(sel);
        }

        function qsa(sel, root) {
            return Array.prototype.slice.call((root || document).querySelectorAll(sel));
        }

        function el(tag, cssText, extra) {
            var e = document.createElement(tag);
            if (cssText) e.style.cssText = cssText;
            if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
            return e;
        }

        /* ============================================================
           SHARED STYLES  (mobile-first, 44px tap targets)
        ============================================================ */
        var S = {
            overlay:  "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:999990",
            panel:    "position:fixed;top:6%;left:50%;transform:translateX(-50%);" +
                      "width:92%;max-width:390px;" +
                      "max-height:calc(88vh - env(safe-area-inset-bottom,20px));" +
                      "background:#fff;border:2px solid #333;border-radius:14px;" +
                      "z-index:999999;display:flex;flex-direction:column;overflow:hidden;" +
                      "box-shadow:0 8px 32px rgba(0,0,0,.28)",
            hdr:      "background:#1a1a2e;color:#fff;padding:12px 14px;" +
                      "font-size:15px;font-weight:700;text-align:center;flex-shrink:0;" +
                      "letter-spacing:.3px",
            scroll:   "overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1;padding:10px",
            foot:     "padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px)) 10px;" +
                      "border-top:1px solid #e0e0e0;background:#fafafa;" +
                      "flex-shrink:0;display:flex;gap:6px;flex-wrap:wrap",
            btn:      "flex:1 1 auto;min-height:44px;padding:9px 10px;font-size:14px;" +
                      "font-weight:600;border:1.5px solid #bbb;border-radius:10px;" +
                      "background:#fff;cursor:pointer;transition:background .15s",
            btnPri:   "flex:1 1 auto;min-height:44px;padding:9px 10px;font-size:14px;" +
                      "font-weight:700;border:none;border-radius:10px;background:#1a1a2e;" +
                      "color:#fff;cursor:pointer;transition:background .15s",
            btnDanger:"flex:1 1 auto;min-height:44px;padding:9px 10px;font-size:14px;" +
                      "font-weight:700;border:none;border-radius:10px;background:#c0392b;" +
                      "color:#fff;cursor:pointer",
            row:      "margin-bottom:8px;padding:10px 12px;border-radius:11px;" +
                      "display:flex;align-items:flex-start;gap:10px;font-size:14px",
            sep:      "font-size:10px;font-weight:700;letter-spacing:1.2px;color:#888;" +
                      "text-transform:uppercase;padding:4px 0 2px 2px;margin-top:6px"
        };

        /* ============================================================
           META EXTRACTION  (order details page)
        ============================================================ */
        function meta() {
            var acct = "", name = "", ord = "", od = "";
            var e = qs("#ctl00_cp1_DetailsView1_lblShip2Name");
            if (e) {
                var t = txt(e).split(" - ");
                acct = (t[0] || "").trim();
                name = t.slice(1).join(" - ").trim();
            }
            var i = qs("#ctl00_cp1_op1_txtOrderNo");
            if (i) ord = (i.value || "").trim();
            qsa("#ctl00_cp1_DetailsView4 tr").forEach(function (r) {
                var k = r.cells && r.cells[0] ? txt(r.cells[0]) : "";
                if (k === "Order Date") od = r.cells[1] ? txt(r.cells[1]) : "";
            });
            return { acct: acct, name: name, ord: ord, od: od };
        }

        /* ============================================================
           ITEM EXTRACTION
        ============================================================ */
        function st(r) {
            var s = r.querySelector("td.hidden-phone");
            return s ? txt(s) : "";
        }

        function qty(r) {
            var q = r.querySelector("div.visible-phone small");
            if (q && q.textContent.indexOf("Qty") > -1)
                return q.textContent.replace(/[^\d.]/g, "").replace(/\.0+$/, "");
            var t = r.querySelector("td:nth-child(3)");
            return t ? txt(t).replace(/[^\d.]/g, "").replace(/\.0+$/, "") : "";
        }

        function items() {
            var a = [];
            qsa("#ctl00_cp1_gvSalesOrderLines tr").forEach(function (r) {
                var p = r.querySelector("span[id*='lblItemId'] b"),
                    d = r.querySelector("span[id*='lblItemDescription']");
                if (!p) return;
                var s = (st(r) || "").trim();
                a.push({
                    pn:  txt(p),
                    sd:  (d ? txt(d) : "").substring(0, 30),
                    qt:  qty(r),
                    bo:  (s === "B" || s === "D" || s === "S"),
                    ds:  s,
                    row: r
                });
            });
            a.sort(function (x, y) {
                return x.pn.localeCompare(y.pn, undefined, { numeric: true });
            });
            return a;
        }

        /* ============================================================
           EMAIL COMPOSER
           iOS/Mac  → ms-outlook://  (opens Outlook directly)
           Android/other → mailto:   (opens default mail app)
           Windows PC -> mailto: with a fallback box (composePC)
        ============================================================ */
        var isApple = /ipad|iphone|ipod|macintosh/i.test(navigator.userAgent) &&
                      !window.MSStream;

        function compose(to, subject, body) {
            var p = [];
            if (to)      p.push("to="      + encodeURIComponent(to));
            if (subject) p.push("subject=" + encodeURIComponent(subject));
            if (body)    p.push("body="    + encodeURIComponent(body));
            var qs = p.join("&");
            if (/windows nt/i.test(navigator.userAgent)) {
                composePC(to, subject, body);
                return;
            }
            location.href = isApple
                ? "ms-outlook://compose?" + qs
                : "mailto:?" + qs;
        }

        /* Windows PC: a mailto: link opens whatever Windows has set as the
           email app. If that is the browser, nothing happens and there is no
           error, so watch for the page losing focus and offer other ways.
           Windows also drops mailto: links over about 2,000 characters. */
        function composePC(to, subject, body) {
            to = to || ""; subject = subject || "";
            if (subject.length > 200) subject = subject.substring(0, 197) + "...";
            body = String(body || "").replace(/\r?\n/g, "\r\n");
            function enc(b) {
                return "subject=" + encodeURIComponent(subject) +
                       (b ? "&body=" + encodeURIComponent(b) : "");
            }
            function mailUrl(b) {
                return "mailto:" + encodeURIComponent(to).replace(/%40/g, "@") + "?" + enc(b);
            }
            function webUrl(b) {
                return "https://outlook.office.com/mail/deeplink/compose?" +
                       (to ? "to=" + encodeURIComponent(to) + "&" : "") + enc(b);
            }
            var tooLong = mailUrl(body).length > 1900;

            /* An .eml file marked X-Unsent opens in the Outlook app as a filled-in
               email, whatever Windows has set for MAILTO, and at any length. */
            function b64(t) {
                var by = new TextEncoder().encode(t), o = "";
                for (var i = 0; i < by.length; i++) o += String.fromCharCode(by[i]);
                return btoa(o);
            }
            function subjHeader() {
                var out = [], cur = "";
                Array.from(subject.replace(/[\r\n]+/g, " ")).forEach(function (ch) {
                    if (new TextEncoder().encode(cur + ch).length > 42) { out.push(cur); cur = ""; }
                    cur += ch;
                });
                if (cur) out.push(cur);
                return out.map(function (x) { return "=?UTF-8?B?" + b64(x) + "?="; }).join("\r\n ");
            }
            function saveEml() {
                var html = '<html><body><div style="font-family:Calibri,Arial,sans-serif;font-size:11pt">' +
                    body.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
                        .replace(/\r\n/g, "<br>\r\n") + "</div></body></html>";
                var eml = "X-Unsent: 1\r\n" +
                    (to ? "To: " + to.replace(/[\r\n]+/g, " ") + "\r\n" : "") +
                    "Subject: " + subjHeader() + "\r\n" +
                    "MIME-Version: 1.0\r\n" +
                    "Content-Type: text/html; charset=utf-8\r\n" +
                    "Content-Transfer-Encoding: base64\r\n\r\n" +
                    b64(html).replace(/(.{76})/g, "$1\r\n") + "\r\n";
                var url = URL.createObjectURL(new Blob([eml], { type: "message/rfc822" }));
                var a = document.createElement("a");
                a.href = url;
                a.download = (subject.replace(/[^A-Za-z0-9 #_-]+/g, " ").replace(/\s+/g, " ")
                    .trim().substring(0, 60) || "Email") + ".eml";
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
            }

            function watch(onNothing) {
                var left = false;
                function gone() { left = true; }
                window.addEventListener("blur", gone);
                setTimeout(function () {
                    window.removeEventListener("blur", gone);
                    if (!left) onNothing();
                }, 3000);
            }

            function panel(why, showFix) {
                var p = makePanel("Email");
                var box = el("div", S.scroll + ";padding:14px;font-size:14px;line-height:1.5;color:#222");
                var msg = el("div", "margin-bottom:10px;font-weight:600");
                msg.textContent = why;
                box.appendChild(msg);

                function big(label, fn) {
                    var b = el("button", S.btnPri + ";display:block;width:100%;margin:0 0 8px;min-height:42px");
                    b.textContent = label;
                    b.addEventListener("click", function () { fn(b); });
                    box.appendChild(b);
                }
                big("Open in the Outlook app", function () {
                    saveEml();
                    msg.textContent = "An email file was downloaded. Click it in your browser's downloads " +
                        "(top right) and it opens in Outlook, filled in. If Windows asks, pick Outlook.";
                });
                /* Outlook on the web can drop the text, so it is always copied too */
                big("Outlook on the web (copies the text)", function () {
                    copyText(body, function () {
                        msg.textContent = "The text is copied. Click in the new email and press Ctrl+V. " +
                            "If only your inbox opens, click New mail first" + (to ? " and send it to " + to : "") + ".";
                        window.open(webUrl(""), "_blank");
                    }, function () { alert("Copy didn't work. Use the text in the box."); });
                });
                big("Copy the email", function (b) {
                    copyText("To: " + to + "\r\nSubject: " + subject + "\r\n\r\n" + body, function () {
                        b.textContent = "Copied";
                        setTimeout(function () { b.textContent = "Copy the email"; }, 2000);
                    });
                });
                if (showFix) {
                    var fix = el("div", "margin:4px 0 10px;padding:10px;background:#f5f5f8;border-radius:10px;font-size:13px");
                    fix.textContent = "To make it open by itself: Windows Settings > Apps > Default apps. " +
                        "Type MAILTO in the top box, click what it shows, pick Outlook, then Set default.";
                    box.appendChild(fix);
                }
                var ta = el("textarea", "width:100%;box-sizing:border-box;height:110px;font-size:12px;" +
                    "border:1px solid #ccc;border-radius:8px;padding:8px;color:#222;background:#fff");
                ta.readOnly = true;
                ta.value = body;
                box.appendChild(ta);
                p.panel.appendChild(box);

                var foot = el("div", S.foot);
                var bX = el("button", S.btnDanger);
                bX.textContent = "Close";
                bX.addEventListener("click", p.close);
                foot.appendChild(bX);
                p.panel.sealFooter(foot);
            }

            if (tooLong) {
                panel("This is a long email. Pick how to open it:", false);
                return;
            }
            watch(function () { panel("Did Outlook open? If not, pick one:", true); });
            location.href = mailUrl(body);
        }

        /* ============================================================
           OVERLAY HELPER
           Full-screen overlay contains the card so the footer is always
           above Safari's bottom toolbar on iPhone/iPad.
           Returns { panel, close }. Callers append a scroll div then
           call panel.sealFooter(el) to pin the footer at the bottom.
        ============================================================ */
        function makePanel(title, onClose) {
            /* full-screen backdrop */
            var ov = el("div",
                "position:fixed;inset:0;z-index:999999;" +
                "background:rgba(0,0,0,.48);" +
                "display:flex;flex-direction:column;" +
                "align-items:center;justify-content:center;" +
                "padding:env(safe-area-inset-top,12px) 0 " +
                       "env(safe-area-inset-bottom,12px) 0");

            /* card — safe-area aware so footer never hides behind Safari toolbar */
            var pan = el("div",
                "display:flex;flex-direction:column;" +
                "width:92%;max-width:390px;" +
                "max-height:calc(100vh - env(safe-area-inset-top,12px) - env(safe-area-inset-bottom,12px) - 24px);" +
                "background:#fff;" +
                "border:2px solid #333;border-radius:14px;overflow:hidden;" +
                "box-shadow:0 8px 32px rgba(0,0,0,.30)");

            var hdr = el("div", S.hdr);
            hdr.textContent = title;
            pan.appendChild(hdr);

            function close() {
                if (ov.parentNode) ov.parentNode.removeChild(ov);
                if (onClose) onClose();
            }

            ov.addEventListener("click", function (e) {
                if (e.target === ov) close();
            });

            pan.sealFooter = function (footEl) {
                footEl.style.flexShrink = "0";
                pan.appendChild(footEl);
            };

            ov.appendChild(pan);
            document.body.appendChild(ov);
            return { panel: pan, close: close };
        }

        /* ============================================================
           PART NUMBER LOOKUP
        ============================================================ */
        function pnLookup(pn) {
            try {
                window.open(
                    "https://wc.smalink.net/common/inventory/itemlookup.aspx?searchstring=" +
                    encodeURIComponent(pn), "_blank"
                );
            } catch (e) {}
        }

        /* ============================================================
           SHIPMENT / PICK-TICKET GRID HELPERS
           Used by both the Tracking picker mode and the Order-email
           pick-ticket gathering step below.

           WHY THIS EXISTS (bug fix, July 2026):
           1) The order-email flow used to click the visible "Pick
              Tickets" tab AND a hidden load button at the same time.
              That fires two competing ASP.NET postbacks, which is what
              caused the occasional "hang" when creating an order email.
              Fix: only ever click the visible tab anchor.
           2) Both flows used a fixed timeout (800ms / 400ms*20) before
              reading the shipment grid. If the grid already had rows
              in it from a previous tab load, or the postback was slow,
              this could read stale or incomplete data.
           3) (Round 2 fix) The first version of the fix above only
              declared "done" once shipment ROWS appeared. On an order
              with zero pick tickets, no rows ever appear, so it always
              burned the full ~10s ceiling before giving up -- which is
              exactly the "slow to create email" symptom. Fix: instead
              of waiting only for rows, watch the whole Pick-Tickets
              pane's content and consider it "loaded" once that content
              stops changing between two consecutive checks (~600ms
              apart) -- whether that settled content has rows in it or
              legitimately has none. Rows appearing is still treated as
              an instant done signal so the normal (has data) case is
              never slowed down.
        ============================================================ */
        function tabIsActive(tab) {
            if (!tab) return false;
            if (tab.classList && tab.classList.contains("active")) return true;
            var li = tab.closest ? tab.closest("li") : null;
            if (li && li.classList && li.classList.contains("active")) return true;
            if (tab.getAttribute && tab.getAttribute("aria-selected") === "true") return true;
            return false;
        }

        function shipmentRows() {
            return qsa("#ctl00_cp1_gvwShipments tr.gridrow, #ctl00_cp1_gvwShipments tr.altgridrow");
        }

        function shipmentSignature() {
            return shipmentRows().map(function (r) { return txt(r); }).join("|");
        }

        /* Broader signature covering the whole Pick-Tickets tab pane (not just
           grid rows) so we can tell the difference between "still loading"
           and "genuinely empty, already loaded" -- both look like zero rows,
           but only one of them should make us keep waiting. */
        function pickTicketsPaneSignature() {
            var pane = document.getElementById("picktickets");
            if (pane) {
                return (pane.textContent || "").replace(/\s+/g, " ").trim().slice(0, 4000);
            }
            return shipmentSignature();
        }

        function waitForShipmentGrid(cb) {
            var ptTab = qs("a[href='#picktickets']");

            /* Only click the visible tab -- never a hidden "load" button too. */
            if (ptTab) {
                try { ptTab.click(); } catch (e) {}
            }

            var attempts    = 0;
            var maxAttempts = 15; /* ~500ms head-start + 15*300ms ≈ 5s hard ceiling */
            var lastSig     = null;

            function poll() {
                attempts++;
                var rows = shipmentRows();
                var sig  = pickTicketsPaneSignature();

                /* Rows already present -- data has loaded, don't wait any longer. */
                var haveRows = rows.length > 0;

                /* Content unchanged since the previous check -- whatever state
                   the pane is in (rows, or a legitimate "no pick tickets" state)
                   has settled, so it's safe to read now. (attempts > 1 so we
                   always take at least one real look before declaring "stable".) */
                var stable = attempts > 1 && sig === lastSig;
                lastSig = sig;

                if (haveRows || stable || attempts >= maxAttempts) {
                    cb();
                } else {
                    setTimeout(poll, 300);
                }
            }

            /* small head-start so the postback has time to kick off before we
               start comparing signatures */
            setTimeout(poll, 500);
        }

        /* ============================================================
           STATUS TSV  (for clipboard copy)
        ============================================================ */
        function statusTSV(it) {
            var m = meta(), out = [];
            it.forEach(function (i) {
                if (!i.ds) return;
                var td   = i.row.querySelectorAll("td");
                var cost = td[4] ? money(txt(td[4])) : 0;
                var ext  = td[5] ? money(txt(td[5])) : 0;
                var q    = parseFloat(String(i.qt || "").replace(/[^0-9.]/g, "")) || 0;
                if (!ext && cost && q) ext = +(cost * q).toFixed(2);
                out.push([
                    m.od, m.ord, m.name, m.acct,
                    i.ds, i.pn, i.sd, i.qt,
                    cost ? cost.toFixed(2) : "",
                    ext  ? ext.toFixed(2)  : ""
                ].join("\t"));
            });
            return out.join("\n");
        }

        /* ============================================================
           CSV EXPORT  (iOS-safe)
        ============================================================ */
        function orderToCSV() {
            var rows = qsa(
                "#ctl00_cp1_gvSalesOrderLines tr.gridrow," +
                "#ctl00_cp1_gvSalesOrderLines tr.altgridrow"
            );
            if (!rows.length) { alert("No items found."); return; }

            function g(t) { return '"' + String(t || "").replace(/"/g, '""') + '"'; }

            var csv = ["Item Number","Short Description","Long Description","Disposition",
                "Qty Ordered","UOM","Unit Price","Extended Price","Qty Allocated",
                "Qty on Pick-Tickets","Qty Invoiced","Complete","Open $","Net Weight"
            ].join(",") + "\n";

            rows.forEach(function (r) {
                var c   = r.querySelectorAll("td"), ic = c[0];
                if (!ic) return;
                var num = ic.querySelector("span b")                         ? txt(ic.querySelector("span b"))                         : "";
                var sd  = ic.querySelector("span[id*='lblItemDescription']") ? txt(ic.querySelector("span[id*='lblItemDescription']")) : "";
                var ld  = ic.querySelector("small")                          ? txt(ic.querySelector("small"))                          : "";
                var comp = c[9] && c[9].querySelector("i.fa-check-square") ? "Yes" : "No";
                csv += [
                    num, sd, ld,
                    c[1]  ? txt(c[1])                              : "",
                    c[2]  ? txt(c[2]).replace(/\.000$/, "")        : "",
                    c[3]  ? txt(c[3])                              : "",
                    c[4]  ? txt(c[4]).replace(/^\$/, "")           : "",
                    c[5]  ? txt(c[5]).replace(/^\$/, "")           : "",
                    c[6]  ? txt(c[6]).replace(/\.000$/, "")        : "",
                    c[7]  ? txt(c[7]).replace(/\.000$/, "")        : "",
                    c[8]  ? txt(c[8]).replace(/\.000$/, "")        : "",
                    comp,
                    c[10] ? txt(c[10]).replace(/^\$/, "")          : "",
                    c[11] ? txt(c[11])                             : ""
                ].map(g).join(",") + "\n";
            });

            /* iOS-safe: open blob in new tab instead of <a>.click() */
            var blob = new Blob([csv], { type: "text/csv" });
            var url  = URL.createObjectURL(blob);
            var isIOS = /ipad|iphone|ipod/i.test(navigator.userAgent);
            if (isIOS) {
                window.open(url, "_blank");
            } else {
                var a = el("a");
                a.href = url;
                a.download = "order_lines.csv";
                a.click();
            }
            setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
        }

        /* ============================================================
           CLIPBOARD HELPER  (iOS-safe fallback)
        ============================================================ */
        function copyText(text, onOk, onFail) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(onOk, onFail || function () {
                    fallbackCopy(text, onOk, onFail);
                });
            } else {
                fallbackCopy(text, onOk, onFail);
            }
        }

        function fallbackCopy(text, onOk, onFail) {
            var ta = el("textarea",
                "position:fixed;top:-9999px;left:-9999px;opacity:0");
            ta.value = text;
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            try {
                document.execCommand("copy");
                if (onOk) onOk();
            } catch (e) {
                if (onFail) onFail();
                else alert("Copy failed — please copy manually.");
            }
            document.body.removeChild(ta);
        }

        /* ============================================================
           ITEM PICKER  — 3-mode: Order / RMA / ETA
        ============================================================ */
        function picker(it, title, done) {
            var p   = makePanel(title);
            var pan = p.panel;

            /* current mode: "order" | "rma" | "eta" */
            var curMode = "order";

            /* ── Segmented 3-way toggle ── */
            var segWrap = el("div",
                "padding:8px 10px;border-bottom:1px solid #e0e0e0;background:#f5f5f8;" +
                "flex-shrink:0;display:flex;gap:0;border-radius:0");

            var MODES = [
                { key: "order",    label: "Order"    },
                { key: "rma",      label: "RMA"      },
                { key: "eta",      label: "ETA"      },
                { key: "tech",     label: "Tech"     },
                { key: "tracking", label: "Tracking" }
            ];

            var segBtns = {};
            MODES.forEach(function (m, idx) {
                var last = idx === MODES.length - 1;
                var b = el("button",
                    "flex:1;min-height:36px;font-size:13px;font-weight:700;" +
                    "border:1.5px solid #1a1a2e;cursor:pointer;transition:background .12s;" +
                    "border-radius:" +
                        (idx === 0 ? "8px 0 0 8px" : last ? "0 8px 8px 0" : "0") +
                    ";margin-left:" + (idx === 0 ? "0" : "-1.5px"));
                b.textContent = m.label;
                segBtns[m.key] = b;
                b.addEventListener("click", function () { setMode(m.key); });
                segWrap.appendChild(b);
            });

            function setMode(mode) {
                curMode = mode;
                MODES.forEach(function (m) {
                    var b = segBtns[m.key];
                    if (m.key === mode) {
                        b.style.background = "#1a1a2e";
                        b.style.color      = "#fff";
                    } else {
                        b.style.background = "#fff";
                        b.style.color      = "#1a1a2e";
                    }
                });
                /* show/hide RMA dropdowns & qty inputs based on mode */
                qsa("input[type=checkbox]", list).forEach(function (c) {
                    if (!c._sel || !c._qtyIn) return;
                    if (mode === "rma" && c.checked) {
                        c._sel.style.display   = "block";
                        c._qtyIn.style.display = "inline-block";
                    } else {
                        c._sel.style.display   = "none";
                        c._qtyIn.style.display = "none";
                        c._sel.value = "";
                    }
                });
                /* update hint text */
                hint.textContent =
                    mode === "rma"      ? "Check items to return — select a reason for each"  :
                    mode === "eta"      ? "Check items needing an ETA — one email per part"   :
                    mode === "tech"     ? "Check items needing Tech Help — one email per part" :
                    mode === "tracking" ? "Loading shipment info from Pick-Tickets tab…"       :
                                          "Check items to include in the order email";
                /* update primary button label */
                if (mode === "tracking") {
                    bOk.innerHTML = '<span style="display:inline-flex;align-items:center;justify-content:center;' +
                        'width:18px;height:18px;background:#25d366;border-radius:4px;' +
                        'font-size:12px;line-height:1;margin-right:5px;">💬</span>Text To';
                } else {
                    bOk.textContent =
                        mode === "rma"  ? "📦  Create RMA Email"       :
                        mode === "eta"  ? "⏱  Send ETA Request(s)"     :
                        mode === "tech" ? "🔧  Send Tech Help Email"    :
                                          "📋  Create Order Email";
                }
                /* show/hide tracking panel + copy button */
                if (mode === "tracking") {
                    list.style.display     = "none";
                    bCopy.style.display    = "";
                    bOutlook.style.display = "";
                    if (!trackingDiv) { buildTrackingPanel(); }
                    trackingDiv.style.display = "";
                } else {
                    list.style.display     = "";
                    bCopy.style.display    = "none";
                    bOutlook.style.display = "none";
                    if (trackingDiv) trackingDiv.style.display = "none";
                }
            }

            pan.appendChild(segWrap);

            /* ── Hint line ── */
            var hint = el("div",
                "padding:5px 12px;font-size:11px;color:#777;background:#fafafa;" +
                "border-bottom:1px solid #ebebeb;flex-shrink:0");
            pan.appendChild(hint);

            /* ── Scrollable list ── */
            var list = el("div", S.scroll);
            pan.appendChild(list);

            /* ── Tracking panel (lazy-built when tab selected) ── */
            var trackingDiv = null;

            function buildTrackingPanel() {
                trackingDiv = el("div", S.scroll + ";padding:10px 12px");
                pan.insertBefore(trackingDiv, list.nextSibling);

                /* carrier → tracking URL */
                var CARRIERS = [
                    { key:"UPS",          fn:function(n){ return "https://www.ups.com/track?tracknum="+n; }},
                    { key:"FEDEX FREIGHT",fn:function(n){ return "https://www.fedexfreight.com/fedextrack/?trknbr="+n+"&trkqual=~"+n+"~FDFR"; }},
                    { key:"FEDEX",        fn:function(n){ return "https://www.fedex.com/fedextrack/?trknbr="+n; }},
                    { key:"USPS",         fn:function(n){ return "https://tools.usps.com/go/TrackConfirmAction?qtc_tLabels1="+n; }},
                    { key:"SOUTHEASTERN", fn:function(n){ return "https://www.sefl.com/webconnect/tracing?Type=PN&RefNum1="+n; }},
                    { key:"SEFL",         fn:function(n){ return "https://www.sefl.com/webconnect/tracing?Type=PN&RefNum1="+n; }},
                    { key:"ESTES",        fn:function(n){ return "https://www.estesexpress.com/myestes/tracking?pro="+n; }},
                    { key:"AVERITT",      fn:function(n){ return "https://www.averittexpress.com/trk.action?type=P&id="+n; }},
                    { key:"SAIA",         fn:function(n){ return "https://www.saia.com/track/details;pro="+n; }},
                    { key:"OLD DOMINION", fn:function(n){ return "https://www.odfl.com/Trace/TraceAction.do?pro="+n; }},
                    { key:"ODW",          fn:function(n){ return "https://www.odfl.com/Trace/TraceAction.do?pro="+n; }},
                    { key:"DAYTON",       fn:function(n){ return "https://tools.daytonfreight.com/tracking/detail/"+n; }},
                    { key:"AAA COOPER",   fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                    { key:"AAA-COOPER",   fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                    { key:"AAACOOPER",    fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                    { key:"XPO",          fn:function(n){ return "https://ext-web.ltl-xpo.com/public-app/shipments?referenceNumber="+n; }},
                    { key:"CONWAY",       fn:function(n){ return "https://ext-web.ltl-xpo.com/public-app/shipments?referenceNumber="+n; }},
                    { key:"N&M",          fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                    { key:"N & M",        fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                    { key:"NMTRANSFER",   fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                    { key:"SPEE-DEE",     fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }},
                    { key:"SPEEDEE",      fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }},
                    { key:"SPEED-DEE",    fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }}
                ];

                function getTrackUrl(carrier, num) {
                    var cu = (carrier||"").toUpperCase();
                    for (var i=0;i<CARRIERS.length;i++) {
                        if (cu.indexOf(CARRIERS[i].key)>-1) return CARRIERS[i].fn(num);
                    }
                    return null;
                }

                function renderShipments() {
                    trackingDiv.innerHTML = "";
                    var m    = meta();
                    var rows = qsa("#ctl00_cp1_gvwShipments tr.gridrow, #ctl00_cp1_gvwShipments tr.altgridrow");

                    if (!rows.length) {
                        var msg = el("div","padding:20px;text-align:center;font-size:13px;color:#888");
                        msg.textContent = "No shipments found. Make sure the Pick-Tickets tab has loaded.";
                        trackingDiv.appendChild(msg);
                        return;
                    }

                    var textLines = [];
                    if (m.ord)  textLines.push("Order #"+m.ord);
                    if (m.name) textLines.push(m.name);
                    textLines.push("");

                    rows.forEach(function(r) {
                        var c = r.querySelectorAll("td");
                        if (c.length<6) return;
                        var tracking = txt(c[3]).trim();
                        var carrier  = txt(c[5]).trim();
                        var inv      = txt(c[1]).trim();
                        var date     = txt(c[2]).trim();
                        var direct   = txt(c[4]).trim();
                        var url      = tracking ? getTrackUrl(carrier,tracking) : null;

                        var card = el("div","border:1.5px solid #dde;border-radius:12px;padding:12px;margin-bottom:10px;background:#fafafa");

                        /* carrier row */
                        var cRow = el("div","font-size:14px;font-weight:700;color:#1a1a2e;margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap");
                        var cName = el("span"); cName.textContent = "🚛  "+(carrier||"Unknown Carrier");
                        cRow.appendChild(cName);
                        if (direct==="Y") {
                            var db=el("span","font-size:10px;font-weight:700;background:#e8f5e9;color:#2e7d32;padding:2px 8px;border-radius:20px;border:1px solid #a5d6a7");
                            db.textContent="DIRECT"; cRow.appendChild(db);
                        }
                        card.appendChild(cRow);

                        /* tracking number */
                        if (tracking) {
                            if (url) {
                                var a=el("a","font-size:15px;font-weight:700;color:#1565c0;text-decoration:underline;word-break:break-all;display:block;margin-bottom:4px");
                                a.textContent=tracking; a.href=url; a.target="_blank";
                                card.appendChild(a);
                                textLines.push(carrier+": "+tracking);
                                textLines.push(url);
                            } else {
                                var sp=el("span","font-size:15px;font-weight:700;color:#333;word-break:break-all;display:block;margin-bottom:2px;user-select:all");
                                sp.textContent=tracking; card.appendChild(sp);
                                var note=el("div","font-size:11px;color:#999;margin-bottom:4px");
                                note.textContent="Tap and hold to copy"; card.appendChild(note);
                                textLines.push(carrier+": "+tracking);
                            }
                            textLines.push("");
                        } else {
                            var noTrk=el("div","font-size:13px;color:#999;margin-bottom:4px");
                            noTrk.textContent="No tracking number yet"; card.appendChild(noTrk);
                            textLines.push(carrier+": (no tracking #)");
                        }

                        /* meta */
                        var meta2=el("div","font-size:12px;color:#888");
                        meta2.textContent=(inv?"Invoice #"+inv+"  ":"")+(date?"· "+date:"");
                        card.appendChild(meta2);

                        trackingDiv.appendChild(card);
                    });

                    /* store textLines for the Text button */
                    trackingDiv._textLines = textLines;
                }

                /* Click the Pick-Tickets tab (if needed) and wait for the grid to
                   actually refresh before rendering -- instead of a fixed 800ms
                   guess, which was returning stale/empty data inconsistently. */
                var ptTab = qs("a[href='#picktickets']");
                if (ptTab && tabIsActive(ptTab) && shipmentRows().length) {
                    renderShipments();
                } else {
                    waitForShipmentGrid(renderShipments);
                }
            }

            /* ── Footer ── */
            var foot = el("div",
                "padding:8px 10px;border-top:1px solid #e0e0e0;background:#fafafa;" +
                "flex-shrink:0;display:flex;flex-direction:column;gap:6px");

            var footRow1 = el("div", "display:flex;gap:6px");
            var bAll  = el("button", S.btn); bAll.textContent  = "All / None";
            var bStat = el("button", S.btn); bStat.textContent = "Copy Status";
            var bCsv  = el("button", S.btn); bCsv.textContent  = "Export CSV";
            [bAll, bStat, bCsv].forEach(function (b) { footRow1.appendChild(b); });

            var footRow2 = el("div", "display:flex;gap:4px");
            var bOk  = el("button", S.btnPri); bOk.textContent  = "Create Email";
            var bCopy= el("button", S.btn);    bCopy.textContent= "📋 Copy";
            var bOutlook = el("button", S.btn); bOutlook.textContent = "🔍 Mail";
            var bCa  = el("button", S.btnDanger); bCa.textContent = "Cancel";
            bCopy.style.display    = "none"; /* only visible in tracking mode */
            bOutlook.style.display = "none"; /* only visible in tracking mode */
            /* compact style so all 4 fit on one row */
            [bOk, bCopy, bOutlook, bCa].forEach(function (b) {
                b.style.fontSize  = "12px";
                b.style.padding   = "5px 4px";
                b.style.minHeight = "32px";
                b.style.flex      = "1 1 0";
                b.style.minWidth  = "0";
                footRow2.appendChild(b);
            });

            foot.appendChild(footRow1);
            foot.appendChild(footRow2);
            pan.sealFooter(foot);

            /* wire copy button */
            bCopy.addEventListener("click", function() {
                var lines = (trackingDiv && trackingDiv._textLines) || [];
                if (!lines.length) { alert("No tracking info loaded yet."); return; }
                copyText(lines.join("\n").trim(), function() {
                    bCopy.textContent = "✓ Copied!";
                    setTimeout(function(){ bCopy.textContent = "📋 Copy"; }, 2000);
                });
            });

            /* wire outlook button */
            bOutlook.addEventListener("click", function () {
                var m2 = meta();
                var q  = m2.ord || "";
                if (!q) { alert("No order number found."); return; }
                copyText(q, function () {
                    alert("Order number copied!\nPaste to search in Outlook.");
                    location.href = "ms-outlook://search";
                }, function () {
                    alert("Order number copied!\nPaste to search in Outlook.");
                    location.href = "ms-outlook://search";
                });
            });

            /* ── Build item rows ── */
            function buildList() {
                list.innerHTML = "";
                it.forEach(function (i) {
                    var rowBg  = i.bo ? "#ffe5e5" : i.ds === "C" ? "#fff8dc" : "#fafafa";
                    var rowBdr = i.bo ? "#cc0000" : i.ds === "C" ? "#d4a017" : "#ddd";

                    var row = el("div",
                        S.row + ";background:" + rowBg + ";border:1.5px solid " + rowBdr);

                    var cb = el("input",
                        "width:20px;height:20px;flex:0 0 auto;margin-top:2px;cursor:pointer");
                    cb.type = "checkbox";

                    var right  = el("div", "flex:1;min-width:0");
                    var topRow = el("div",
                        "display:flex;align-items:center;gap:8px;overflow:hidden");

                    var main = el("span",
                        "flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap");
                    main.textContent = i.qt + " × " + i.pn;

                    /* qty override (RMA partial returns) */
                    var qtyIn = el("input",
                        "display:none;width:54px;padding:4px 6px;font-size:13px;" +
                        "border:1px solid #bbb;border-radius:7px;text-align:center");
                    qtyIn.type = "number"; qtyIn.value = i.qt; qtyIn.min = "1";

                    var mag = el("button",
                        "flex:0 0 auto;padding:4px 10px;font-size:14px;line-height:1;" +
                        "border-radius:8px;border:1px solid #bbb;background:#fff;cursor:pointer");
                    mag.textContent = "🔍"; mag.type = "button";
                    mag.addEventListener("click", function (ev) {
                        ev.preventDefault(); ev.stopPropagation(); pnLookup(i.pn);
                    });

                    topRow.appendChild(main);
                    topRow.appendChild(qtyIn);
                    topRow.appendChild(mag);
                    right.appendChild(topRow);

                    if (i.ds) {
                        var stat = el("div",
                            "margin-top:3px;font-size:12px;font-weight:600;color:#555");
                        stat.textContent = "Status: " + i.ds;
                        right.appendChild(stat);
                    }

                    var desc = el("div",
                        "font-size:12px;color:#666;margin-top:2px;white-space:nowrap;" +
                        "overflow:hidden;text-overflow:ellipsis");
                    desc.textContent = i.sd;
                    right.appendChild(desc);

                    /* RMA reason dropdown */
                    var sel = el("select",
                        "display:none;width:100%;margin-top:8px;padding:7px;font-size:13px;" +
                        "border-radius:8px;border:1px solid #bbb;background:#fff");
                    ["", "Damaged in Transit", "Defective", "Ordered in Error",
                     "Overage", "Shortage", "Wrong Part Shipped"
                    ].forEach(function (x) {
                        var o = document.createElement("option");
                        o.textContent = x; sel.appendChild(o);
                    });
                    right.appendChild(sel);

                    row.appendChild(cb);
                    row.appendChild(right);
                    list.appendChild(row);

                    cb._sel   = sel;
                    cb._qtyIn = qtyIn;
                    cb._base  = i.pn;
                    cb._sdesc = i.sd;
                    cb._item  = i;

                    cb.addEventListener("change", function () {
                        if (curMode === "rma") {
                            sel.style.display   = cb.checked ? "block"        : "none";
                            qtyIn.style.display = cb.checked ? "inline-block" : "none";
                            if (!cb.checked) { sel.value = ""; qtyIn.value = i.qt; }
                        }
                    });
                });
            }

            /* Select All / None */
            var allOn = false;
            bAll.addEventListener("click", function () {
                allOn = !allOn;
                qsa("input[type=checkbox]", list).forEach(function (c) {
                    c.checked = allOn;
                    c.dispatchEvent(new Event("change"));
                });
            });

            bCa.addEventListener("click", p.close);
            bCsv.addEventListener("click", function () { orderToCSV(); });
            bStat.addEventListener("click", function () {
                var tsv = statusTSV(it);
                if (!tsv) { alert("No status-coded items found."); return; }
                copyText(tsv, function () { bStat.textContent = "✓ Copied"; });
            });

            bOk.addEventListener("click", function () {
                /* tracking mode — text the tracking info */
                if (curMode === "tracking") {
                    var lines = (trackingDiv && trackingDiv._textLines) || [];
                    if (!lines.length) { alert("No tracking info loaded yet."); return; }
                    var body = lines.join("\n").trim();
                    var sms  = /ipad|iphone|ipod/i.test(navigator.userAgent)
                        ? "sms:&body="  + encodeURIComponent(body)
                        : "sms:?body="  + encodeURIComponent(body);
                    location.href = sms;
                    return;
                }
                /* copy for email — handled by bCopy button separately */

                var checked = qsa("input[type=checkbox]:checked", list);
                if (!checked.length) { alert("Select at least one item."); return; }

                if (curMode === "tech") {
                    p.close();
                    var pnsTech = checked.map(function (c) { return c._base; });
                    if (pnsTech.length === 1) {
                        compose(
                            "smatechs@smalink.com",
                            "Tech Help For " + pnsTech[0],
                            "Tech Help Needed for " + pnsTech[0] + "\n\n"
                        );
                    } else {
                        compose(
                            "smatechs@smalink.com",
                            "Tech Help For " + pnsTech.join(", "),
                            "Tech Help Needed for the following parts:\n\n" +
                            pnsTech.join("\n") + "\n\n"
                        );
                    }
                    return;
                }

                if (curMode === "eta") {
                    p.close();
                    var pns = checked.map(function (c) { return c._base; });

                    if (pns.length === 1) {
                        /* Single part — use the normal etaPicker with buyer radio */
                        etaPicker(pns[0]);
                    } else {
                        /* Multiple parts — one email listing all parts.
                           Show the buyer picker first, then compose. */
                        var ep = makePanel("ETA Request — " + pns.length + " Parts");
                        var epPan = ep.panel;
                        var epBody = el("div", S.scroll + ";padding:14px");

                        /* part list preview */
                        var preview = el("div",
                            "background:#f5f5f8;border-radius:10px;padding:10px 12px;" +
                            "margin-bottom:14px;font-size:13px;color:#333;line-height:1.7");
                        preview.textContent = pns.join("\n");
                        preview.style.whiteSpace = "pre";
                        epBody.appendChild(preview);

                        /* resolve buyer email same way as etaPicker */
                        var bEl  = qs("#ctl00_cp1_lblBuyer");
                        var bRaw = bEl ? txt(bEl) : "";
                        var bEm  = "";
                        if (bRaw) {
                            bEm = CFG.buyerMap[bRaw] ||
                                  bRaw.toLowerCase().replace(/\s+/g, ".") + "@smalink.com";
                        }

                        function radioRow2(labelTxt, val, chk) {
                            var wrap = el("div",
                                "display:flex;align-items:center;gap:10px;padding:12px 10px;" +
                                "border:1.5px solid #ddd;border-radius:10px;margin-bottom:8px;" +
                                "cursor:pointer;background:#fafafa");
                            var rb = el("input", "width:20px;height:20px;cursor:pointer");
                            rb.type = "radio"; rb.name = "etaTo2"; rb.value = val;
                            if (chk) rb.checked = true;
                            var lbl = el("span", "font-size:14px;color:#333");
                            lbl.textContent = labelTxt;
                            wrap.appendChild(rb); wrap.appendChild(lbl);
                            wrap.addEventListener("click", function () { rb.checked = true; });
                            epBody.appendChild(wrap);
                            return rb;
                        }

                        var ra2 = radioRow2("availabilityrequest@smalink.com",
                                            "availabilityrequest@smalink.com", true);
                        var rb2 = bEm ? radioRow2(bEm, bEm, false) : null;
                        var rc2 = radioRow2("smatechs@smalink.com (Tech Help)",
                                            "smatechs@smalink.com", false);

                        epPan.appendChild(epBody);

                        var epFoot = el("div", S.foot);
                        var bOk2 = el("button", S.btnPri); bOk2.textContent = "Create Email";
                        var bCa2 = el("button", S.btnDanger);    bCa2.textContent = "Cancel";
                        epFoot.appendChild(bOk2); epFoot.appendChild(bCa2);
                        epPan.sealFooter(epFoot);

                        bCa2.addEventListener("click", ep.close);
                        bOk2.addEventListener("click", function () {
                            var isTech2 = rc2.checked;
                            var to = ra2.checked ? ra2.value : (rb2 && rb2.checked ? rb2.value : rc2.value);
                            ep.close();
                            if (isTech2) {
                                compose(
                                    "smatechs@smalink.com",
                                    "Tech Help For " + pns.join(", "),
                                    "Tech Help Needed for the following parts:\n\n" +
                                    pns.join("\n") + "\n\n"
                                );
                            } else {
                                var m3 = meta();
                                var etaBody2 = "Can we get updated ETAs on the following parts?\n\n" + pns.join("\n");
                                if (m3.ord) {
                                    etaBody2 += "\n\nOrder #: " + m3.ord;
                                    if (m3.od) etaBody2 += "\nDate Ordered: " + m3.od;
                                }
                                compose(
                                    to,
                                    "ETA Needed — " + pns.length + " Parts",
                                    etaBody2
                                );
                            }
                        });
                    }
                    return;
                }

                var lines = [];
                checked.forEach(function (c) {
                    var q   = (curMode === "rma" && c._qtyIn && c._qtyIn.value)
                                ? c._qtyIn.value : c._item.qt;
                    var rsn = (curMode === "rma" && c._sel && c._sel.value)
                                ? " — " + c._sel.value : "";
                    lines.push(q + " — " + c._base + " — " + c._sdesc + rsn);
                });
                p.close();
                done(lines, curMode === "rma");
            });

            buildList();
            setMode("order");   /* initialise toggle styles & hint */
        }

        /* ============================================================
           ORDER / RMA / ETA  — unified entry point
        ============================================================ */
        function orderOrRma() {
            var m  = meta();
            var it = items();

            picker(it, "Order / RMA / ETA", function (lines, isRma) {
                if (isRma) {
                    compose(
                        "smareturns@smalink.com",
                        "RMA for " + m.name,
                        "RMA for " + m.name +
                        "\nAccount Number: " + m.acct +
                        "\nOrder Number: "   + m.ord  +
                        "\n\n" + lines.join("\n") +
                        "\n\nPlease email me any return paperwork and call tags as needed."
                    );
                } else {
                    function buildOrderEmail(ptLines) {
                        compose(
                            "",
                            (m.ord ? "Order #" + m.ord + " for " : "Order for ") + m.name,
                            "Order Number: "    + m.ord  +
                            "\nAccount Number: " + m.acct +
                            "\nCompany Name: "   + m.name +
                            (lines.length ? "\n\nItems:\n" + lines.join("\n") : "") +
                            (ptLines.length ? "\n\nPick Tickets:\n" + ptLines.join("\n") : "")
                        );
                    }
                    function gatherPickTickets() {
                        var CARRIERS = [
                            { key:"UPS",          fn:function(n){ return "https://www.ups.com/track?tracknum="+n; }},
                            { key:"FEDEX FREIGHT",fn:function(n){ return "https://www.fedexfreight.com/fedextrack/?trknbr="+n+"&trkqual=~"+n+"~FDFR"; }},
                            { key:"FEDEX",        fn:function(n){ return "https://www.fedex.com/fedextrack/?trknbr="+n; }},
                            { key:"USPS",         fn:function(n){ return "https://tools.usps.com/go/TrackConfirmAction?qtc_tLabels1="+n; }},
                            { key:"SOUTHEASTERN", fn:function(n){ return "https://www.sefl.com/webconnect/tracing?Type=PN&RefNum1="+n; }},
                            { key:"SEFL",         fn:function(n){ return "https://www.sefl.com/webconnect/tracing?Type=PN&RefNum1="+n; }},
                            { key:"ESTES",        fn:function(n){ return "https://www.estesexpress.com/myestes/tracking?pro="+n; }},
                            { key:"AVERITT",      fn:function(n){ return "https://www.averittexpress.com/trk.action?type=P&id="+n; }},
                            { key:"SAIA",         fn:function(n){ return "https://www.saia.com/track/details;pro="+n; }},
                            { key:"OLD DOMINION", fn:function(n){ return "https://www.odfl.com/Trace/TraceAction.do?pro="+n; }},
                            { key:"ODW",          fn:function(n){ return "https://www.odfl.com/Trace/TraceAction.do?pro="+n; }},
                            { key:"DAYTON",       fn:function(n){ return "https://tools.daytonfreight.com/tracking/detail/"+n; }},
                            { key:"AAA COOPER",   fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                            { key:"AAA-COOPER",   fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                            { key:"AAACOOPER",    fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                            { key:"XPO",          fn:function(n){ return "https://ext-web.ltl-xpo.com/public-app/shipments?referenceNumber="+n; }},
                            { key:"CONWAY",       fn:function(n){ return "https://ext-web.ltl-xpo.com/public-app/shipments?referenceNumber="+n; }},
                            { key:"N&M",          fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                            { key:"N & M",        fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                            { key:"NMTRANSFER",   fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                            { key:"SPEE-DEE",     fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }},
                            { key:"SPEEDEE",      fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }},
                            { key:"SPEED-DEE",    fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }}
                        ];
                        function getTrackUrl(carrier, num) {
                            var cu = (carrier||"").toUpperCase();
                            for (var i=0;i<CARRIERS.length;i++) {
                                if (cu.indexOf(CARRIERS[i].key)>-1) return CARRIERS[i].fn(num);
                            }
                            return null;
                        }
                        var rows = qsa("#ctl00_cp1_gvwShipments tr.gridrow, #ctl00_cp1_gvwShipments tr.altgridrow");
                        var out  = [];
                        rows.forEach(function (r) {
                            var c = r.querySelectorAll("td");
                            if (c.length < 6) return;
                            var pt       = txt(c[0]).trim();
                            var tracking = txt(c[3]).trim();
                            var printDt  = txt(c[2]).trim();
                            var carrier  = txt(c[5]).trim();
                            out.push("PT# " + pt + (printDt ? "  \u2014  Printed " + printDt : ""));
                            if (tracking) {
                                out.push((carrier || "Carrier") + ": " + tracking);
                                var url = getTrackUrl(carrier, tracking);
                                if (url) out.push(url);
                            } else {
                                out.push("(no tracking #)");
                            }
                            out.push("");
                        });
                        while (out.length && out[out.length - 1] === "") out.pop();
                        return out;
                    }
                    /* Only click the visible Pick-Tickets tab -- never the hidden
                       load button at the same time (that double-postback was the
                       cause of the occasional hang). Wait for the grid to actually
                       refresh before reading it, so we don't grab stale data. */
                    var ptTab = qs("a[href='#picktickets']");
                    if (ptTab) {
                        if (tabIsActive(ptTab) && shipmentRows().length) {
                            buildOrderEmail(gatherPickTickets());
                        } else {
                            waitForShipmentGrid(function () {
                                buildOrderEmail(gatherPickTickets());
                            });
                        }
                    } else {
                        buildOrderEmail([]);
                    }
                }
            });
        }

        /* ============================================================
           ETA EMAIL PICKER
        ============================================================ */
        function etaPicker(pn) {
            var p   = makePanel("ETA Request — " + pn);
            var pan = p.panel;

            /* resolve buyer email */
            var b   = qs("#ctl00_cp1_lblBuyer");
            var raw = b ? txt(b) : "";
            var em  = "";
            if (raw) {
                em = CFG.buyerMap[raw] ||
                     raw.toLowerCase().replace(/\s+/g, ".") + "@smalink.com";
            }

            var body = el("div", S.scroll + ";padding:14px");

            function radioRow(labelTxt, val, checked) {
                var wrap = el("div",
                    "display:flex;align-items:center;gap:10px;padding:12px 10px;" +
                    "border:1.5px solid #ddd;border-radius:10px;margin-bottom:8px;" +
                    "cursor:pointer;background:#fafafa");
                var rb = el("input", "width:20px;height:20px;cursor:pointer");
                rb.type = "radio"; rb.name = "etaTo"; rb.value = val;
                if (checked) rb.checked = true;
                var lbl = el("span", "font-size:14px;color:#333");
                lbl.textContent = labelTxt;
                wrap.appendChild(rb); wrap.appendChild(lbl);
                wrap.addEventListener("click", function () { rb.checked = true; });
                body.appendChild(wrap);
                return rb;
            }

            var ra = radioRow("availabilityrequest@smalink.com",
                              "availabilityrequest@smalink.com", true);
            var rb = em ? radioRow(em, em, false) : null;
            var rc = radioRow("smatechs@smalink.com (Tech Help)", "smatechs@smalink.com", false);

            pan.appendChild(body);

            var foot = el("div", S.foot);
            var bOk  = el("button", S.btnPri); bOk.textContent  = "Create Email";
            var bCa  = el("button", S.btnDanger);    bCa.textContent  = "Cancel";
            foot.appendChild(bOk); foot.appendChild(bCa);
            pan.sealFooter(foot);

            bCa.addEventListener("click", p.close);
            bOk.addEventListener("click", function () {
                var to = ra.checked ? ra.value : (rb && rb.checked ? rb.value : rc.value);
                var isTech = rc.checked;
                p.close();
                if (isTech) {
                    compose(
                        "smatechs@smalink.com",
                        "Tech Help For " + pn,
                        "Tech Help Needed for " + pn + "\n\n"
                    );
                } else {
                    var m2 = meta();
                    var etaBody = "Can we get an updated ETA on " + pn + "?";
                    if (m2.ord) {
                        etaBody += "\n\nOrder #: " + m2.ord;
                        if (m2.od) etaBody += "\nDate Ordered: " + m2.od;
                    }
                    compose(to, "ETA Needed for " + pn, etaBody);
                }
            });
        }

        /* ============================================================
           LITERATURE REQUEST
        ============================================================ */
        function literatureRequest() {
            var fixed = ["Ink Pens", "Scratch Pads", "Order Pads"];
            var links = qsa(".Catalog a.font-weight-bold");

            if (!links.length) {
                wrongPage(
                    "Literature Request",
                    "The literature list couldn't be found on this page.",
                    "Please navigate to the SMA Documents page first, then tap Literature Request again.",
                    "https://www.smalink.com/Documents",
                    "Go to Documents Page"
                );
                return;
            }

            var docs = links.map(function (l) {
                return txt(l);
            }).filter(Boolean);
            docs = fixed.concat(docs.filter(function (x) {
                return fixed.indexOf(x) === -1;
            }));

            var p   = makePanel("Literature Request");
            var pan = p.panel;
            var list = el("div", S.scroll);

            docs.forEach(function (name) {
                var row = el("div",
                    "display:flex;align-items:center;gap:10px;margin-bottom:8px;" +
                    "padding:10px 12px;border:1.5px solid #ddd;border-radius:11px;" +
                    "font-size:14px;background:#fafafa");

                var cb = el("input", "width:20px;height:20px;cursor:pointer");
                cb.type = "checkbox";

                var lbl = el("div", "flex:1;font-size:14px");
                lbl.textContent = name;

                var qIn = el("input",
                    "width:64px;padding:7px;font-size:14px;border:1.5px solid #bbb;" +
                    "border-radius:8px;text-align:center");
                qIn.type = "number"; qIn.placeholder = "Qty";

                row.appendChild(cb); row.appendChild(lbl); row.appendChild(qIn);
                list.appendChild(row);
                cb._qty  = qIn;
                cb._name = name;
            });

            pan.appendChild(list);

            var foot = el("div", S.foot);
            var bOk  = el("button", S.btnPri); bOk.textContent = "Create Email";
            var bCa  = el("button", S.btnDanger);    bCa.textContent = "Cancel";
            foot.appendChild(bOk); foot.appendChild(bCa);
            pan.sealFooter(foot);

            bCa.addEventListener("click", p.close);
            bOk.addEventListener("click", function () {
                var lines = [];
                qsa("input[type=checkbox]", list).forEach(function (cb) {
                    if (!cb.checked) return;
                    var q = cb._qty && cb._qty.value ? String(cb._qty.value).trim() : "1";
                    if (!q || q === "0") q = "1";
                    lines.push(q + " x " + cb._name);
                });
                if (!lines.length) { alert("Select at least one item."); return; }
                p.close();
                compose("Brianna.Stone@smalink.com", "Literature Request",
                    "Please see list of Literature Requested.\n\n" + lines.join("\n"));
            });
        }

        /* ============================================================
           ORDER VIEWER
        ============================================================ */
        function orderViewer() {
            var docs = [document];
            for (var fi = 0; fi < window.frames.length; fi++) {
                try { if (window.frames[fi].document) docs.push(window.frames[fi].document); }
                catch (e) {}
            }

            var partRows = [];
            docs.forEach(function (d) {
                try {
                    d.querySelectorAll("tr.altgridrow,tr.gridrow").forEach(function (r) {
                        if (r.querySelector(
                            "span[id*='lblItemId'],span[id*='lblItemDesc']," +
                            "span[id*='lblItemDescription']"
                        )) partRows.push(r);
                    });
                } catch (e) {}
            });

            var orderTotal = txt(qs("#ctl00_cp1_lblTotalAmount"));
            var netWeight  = txt(qs("#ctl00_cp1_lblEstimatedNetWeight"));

            var viewItems = [];
            partRows.forEach(function (r, i) {
                viewItems.push({
                    idx:    i,
                    part:   txt(r.querySelector("span[id*='lblItemId']") || r.querySelector("b")),
                    desc:   txt(r.querySelector("span[id*='lblItemDesc']") ||
                               r.querySelector("span[id*='lblItemDescription']")),
                    longDesc: txt(r.querySelector("small")) || "",
                    qty:    txt(r.querySelector("span[id*='lblUnitQuantity']")) || "",
                    cost:   txt(r.querySelector("span[id*='lblUnitPrice']"))    || "",
                    ext:    txt(r.querySelector("span[id*='lblExtendedPrice']")) || ""
                });
            });

            if (!viewItems.length) { alert("No items found on this page."); return; }

            var counts = {};
            viewItems.forEach(function (i) {
                counts[i.part] = (counts[i.part] || 0) + 1;
            });

            /* Full-screen overlay */
            var ov = el("div",
                "position:fixed;inset:0;background:#fff;z-index:999999;display:flex;" +
                "flex-direction:column;font-family:system-ui");

            /* top bar */
            var topBar = el("div",
                "background:#1a1a2e;color:#fff;padding:10px 14px;display:flex;" +
                "align-items:center;gap:10px;flex-shrink:0");

            var titleLbl = el("span", "font-weight:700;font-size:15px;margin-right:auto");
            titleLbl.textContent = "Order Viewer";
            topBar.appendChild(titleLbl);

            /* Sort checkbox */
            var sortWrap = el("label",
                "display:flex;align-items:center;gap:5px;font-size:13px;" +
                "cursor:pointer;white-space:nowrap;color:#eee");
            var sortCb = el("input", "width:16px;height:16px;cursor:pointer");
            sortCb.type = "checkbox"; sortCb.checked = true;
            sortWrap.appendChild(sortCb);
            sortWrap.appendChild(document.createTextNode("Sort by PN"));
            topBar.appendChild(sortWrap);

            /* ---- Export button + dropdown ---- */
            var exportWrap = el("div", "position:relative");
            var bExport = el("button",
                "padding:7px 12px;font-size:13px;border:none;border-radius:8px;" +
                "background:#3a86ff;color:#fff;font-weight:700;cursor:pointer;white-space:nowrap");
            bExport.textContent = "Export \u25be";
            exportWrap.appendChild(bExport);

            var exportMenu = el("div",
                "display:none;position:absolute;bottom:calc(100% + 4px);left:0;" +
                "background:#fff;border:1.5px solid #ddd;border-radius:10px;" +
                "box-shadow:0 -4px 16px rgba(0,0,0,.18);min-width:190px;z-index:9999;overflow:hidden");

            function exportMenuItem(label, handler) {
                var item = el("div",
                    "padding:11px 16px;font-size:13px;font-weight:600;cursor:pointer;" +
                    "color:#1a1a2e;border-bottom:1px solid #f0f0f0");
                item.textContent = label;
                item.addEventListener("mouseenter", function () { item.style.background = "#f5f5f5"; });
                item.addEventListener("mouseleave", function () { item.style.background = ""; });
                item.addEventListener("click", function () {
                    exportMenu.style.display = "none";
                    handler();
                });
                exportMenu.appendChild(item);
            }

            function getSorted() {
                var list = viewItems.slice();
                if (sortCb.checked) list.sort(function (a, b) {
                    return a.part.localeCompare(b.part, undefined,
                        { numeric: true, sensitivity: "base" });
                });
                return list;
            }

            /* Copy for Excel */
            exportMenuItem("Copy for Excel", function () {
                var list = getSorted();
                var rows = [["Part Number","Description","Qty","Cost","Extended"].join("\t")];
                list.forEach(function (i) {
                    rows.push([i.part, i.desc, i.qty, i.cost, i.ext].join("\t"));
                });
                copyText(rows.join("\n"),
                    function () {
                        bExport.textContent = "\u2713 Copied!";
                        setTimeout(function(){ bExport.textContent = "Export \u25be"; }, 2000);
                    },
                    function () { alert("Copy failed."); }
                );
            });

            /* Download .txt */
            exportMenuItem("Download .txt", function () {
                var list = getSorted();
                var rows = [["Part Number","Description","Qty","Cost","Extended"].join("\t")];
                list.forEach(function (i) {
                    rows.push([i.part, i.desc, i.qty, i.cost, i.ext].join("\t"));
                });
                var blob = new Blob([rows.join("\n")], { type: "text/plain" });
                var url  = URL.createObjectURL(blob);
                var a    = document.createElement("a");
                a.href = url;
                a.download = "order_" + new Date().toISOString().slice(0,10) + ".txt";
                document.body.appendChild(a); a.click(); document.body.removeChild(a);
                setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
            });

            /* Download .csv -- includes long description, iOS-safe */
            exportMenuItem("Download .csv", function () {
                var list = getSorted();
                function g(t) { return '"' + String(t || "").replace(/"/g, '""') + '"'; }
                var csv = ["Part Number","Short Description","Long Description","Qty","Unit Price","Extended"].join(",") + "\n";
                list.forEach(function (i) {
                    csv += [i.part, i.desc, i.longDesc, i.qty, i.cost, i.ext].map(g).join(",") + "\n";
                });
                var blob = new Blob([csv], { type: "text/csv" });
                var url  = URL.createObjectURL(blob);
                var isIOS = /ipad|iphone|ipod/i.test(navigator.userAgent);
                if (isIOS) {
                    window.open(url, "_blank");
                } else {
                    var a = document.createElement("a");
                    a.href = url;
                    a.download = "order_" + new Date().toISOString().slice(0,10) + ".csv";
                    document.body.appendChild(a); a.click(); document.body.removeChild(a);
                }
                setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
            });

            /* Save as PDF */
            exportMenuItem("Save as PDF", function () {
                var origLabel = "Export \u25be";
                function buildPdf() {
                    var list = getSorted();
                    var m = meta();
                    var doc = new window.jspdf.jsPDF({ unit: "pt", format: "letter" });
                    var marginX = 40, y = 50;

                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(16);
                    doc.text("Order Summary", marginX, y);
                    y += 24;

                    doc.setFontSize(10);
                    doc.setFont("helvetica", "normal");
                    var headerLines = [];
                    if (m.ord)  headerLines.push("Order Number: "   + m.ord);
                    if (m.acct) headerLines.push("Account Number: " + m.acct);
                    if (m.name) headerLines.push("Company Name: "   + m.name);
                    if (m.od)   headerLines.push("Order Date: "     + m.od);
                    headerLines.forEach(function (line) {
                        doc.text(line, marginX, y);
                        y += 14;
                    });

                    if (orderTotal || netWeight) {
                        y += 6;
                        doc.setFont("helvetica", "bold");
                        var sumParts = [];
                        if (orderTotal) sumParts.push("Order Total: " + orderTotal);
                        if (netWeight)  sumParts.push("Net Weight: "  + netWeight);
                        doc.text(sumParts.join("     "), marginX, y);
                        y += 10;
                        doc.setFont("helvetica", "normal");
                    }

                    var body = list.map(function (i) {
                        return [i.part, i.desc, i.qty, i.cost, i.ext];
                    });

                    doc.autoTable({
                        startY: y + 10,
                        margin: { left: marginX, right: marginX },
                        head: [["Part Number", "Description", "Qty", "Cost", "Extended"]],
                        body: body,
                        styles: { font: "helvetica", fontSize: 9, cellPadding: 5, valign: "top" },
                        headStyles: { fillColor: [26, 26, 46], textColor: 255, fontStyle: "bold" },
                        didParseCell: function (data) {
                            if (data.section === "body" && counts[data.row.raw[0]] > 1) {
                                data.cell.styles.fillColor = [255, 214, 214];
                            }
                        }
                    });

                    var todayStr = new Date().toISOString().slice(0, 10);
                    var safeName = (m.name || "order")
                        .trim()
                        .replace(/[^\w\s-]/g, "")
                        .replace(/\s+/g, "_");
                    var fname = safeName + "_" + todayStr + ".pdf";
                    var blob = doc.output("blob");
                    var isIOS = /ipad|iphone|ipod/i.test(navigator.userAgent);

                    function fallbackOpenOrDownload() {
                        var url = URL.createObjectURL(blob);
                        if (isIOS) {
                            window.open(url, "_blank");
                        } else {
                            var a = document.createElement("a");
                            a.href = url;
                            a.download = fname;
                            document.body.appendChild(a); a.click(); document.body.removeChild(a);
                        }
                        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
                    }

                    var file = null;
                    try { file = new File([blob], fname, { type: "application/pdf" }); }
                    catch (e) { /* File constructor unsupported */ }

                    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
                        navigator.share({ files: [file], title: fname }).catch(function () {
                            /* user cancelled the share sheet -- not an error, do nothing */
                        });
                    } else {
                        fallbackOpenOrDownload();
                    }
                    bExport.textContent = origLabel;
                }

                if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable) {
                    buildPdf();
                } else {
                    bExport.textContent = "Loading\u2026";
                    loadScript("https://wildref.us/tools/jspdf.umd.min.js", function () {
                        loadScript("https://wildref.us/tools/jspdf.plugin.autotable.min.js", function () {
                            buildPdf();
                        });
                    });
                }
            });

            exportWrap.appendChild(exportMenu);
            /* exportWrap goes into bottom bar — not appended to topBar */

            bExport.addEventListener("click", function (e) {
                e.stopPropagation();
                var isOpen = exportMenu.style.display === "block";
                exportMenu.style.display = isOpen ? "none" : "block";
            });
            document.addEventListener("click", function (e) {
                if (!exportWrap.contains(e.target)) {
                    exportMenu.style.display = "none";
                }
            });

            /* Email copy and Close declared here, appended to bottom bar below */
            var bCopyHtml = el("button",
                "flex:1;padding:9px 12px;font-size:13px;border:none;border-radius:8px;" +
                "background:#e8e01a;color:#111;font-weight:700;cursor:pointer;white-space:nowrap");
            bCopyHtml.textContent = "Copy (Email)";

            var bClose = el("button",
                "flex:1;padding:9px 12px;font-size:13px;border:none;border-radius:8px;" +
                "background:#e74c3c;color:#fff;font-weight:700;cursor:pointer");
            bClose.textContent = "\u2715 Close";

            ov.appendChild(topBar);

            /* summary bar */
            var sumBar = el("div",
                "background:#f0f0f8;border-bottom:1px solid #ddd;padding:8px 14px;" +
                "font-size:13px;display:flex;gap:16px;flex-wrap:wrap;flex-shrink:0");
            if (orderTotal) {
                var sTotal = el("span", "font-weight:700");
                sTotal.textContent = orderTotal;
                sumBar.appendChild(sTotal);
            }
            if (netWeight) {
                var sWt = el("span", "color:#555");
                sWt.textContent = "Net Weight: " + netWeight;
                sumBar.appendChild(sWt);
            }
            var sLegend = el("span","display:inline-flex;align-items:center;gap:5px;color:#555");
            var sBox    = el("span",
                "display:inline-block;width:12px;height:12px;background:#ffd6d6;" +
                "border:1px solid #cc9999;border-radius:2px");
            sLegend.appendChild(sBox);
            sLegend.appendChild(document.createTextNode("= duplicate part number"));
            sumBar.appendChild(sLegend);
            ov.appendChild(sumBar);

            /* table */
            var tblWrap = el("div",
                "flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:0");
            var tbl = document.createElement("table");
            tbl.style.cssText =
                "border-collapse:collapse;font-family:monospace;font-size:13px;width:100%";

            function renderTable(sorted) {
                var list = viewItems.slice();
                if (sorted) list.sort(function (a, b) {
                    return a.part.localeCompare(b.part, undefined,
                        { numeric: true, sensitivity: "base" });
                });
                tbl.innerHTML = "";
                var hRow = document.createElement("tr");
                hRow.style.cssText = "background:#1a1a2e;position:sticky;top:0";
                var cols = ["Part Number","Description","Qty","Cost","Extended"];
                cols.forEach(function (h) {
                    var th = document.createElement("th");
                    th.textContent = h;
                    th.style.cssText =
                        "padding:9px 10px;text-align:left;color:#fff;white-space:nowrap;" +
                        "border-right:1px solid #2d2d4e;font-weight:700;font-size:13px";
                    hRow.appendChild(th);
                });
                tbl.appendChild(hRow);
                list.forEach(function (i, idx) {
                    var isDup = counts[i.part] > 1;
                    var tr = document.createElement("tr");
                    tr.style.background = isDup ? "#ffd6d6" : (idx % 2 === 0 ? "#fff" : "#f7f7fb");
                    var vals = [i.part, i.desc, i.qty, i.cost, i.ext];
                    vals.forEach(function (v, vi) {
                        var td = document.createElement("td");
                        td.textContent = v;
                        td.style.cssText =
                            "padding:7px 10px;border-bottom:1px solid #e8e8e8;" +
                            "vertical-align:top;white-space:nowrap";
                        tr.appendChild(td);
                    });
                    tbl.appendChild(tr);
                });
                tblWrap.innerHTML = "";
                tblWrap.appendChild(tbl);
            }

            /* bottom bar -- Export, Copy Email, Close */
            var botBar = el("div",
                "background:#fff;border-top:1.5px solid #ddd;padding:10px 14px;" +
                "display:flex;gap:8px;align-items:center;flex-shrink:0;" +
                "padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))");

            /* Export wrap goes into bottom bar */
            exportWrap.style.flex = "1";
            botBar.appendChild(exportWrap);
            botBar.appendChild(bCopyHtml);
            botBar.appendChild(bClose);
            ov.appendChild(tblWrap);
            ov.appendChild(botBar);
            document.body.appendChild(ov);
            renderTable(true);

            sortCb.onchange = function () { renderTable(sortCb.checked); };

            /* Email copy */
            bCopyHtml.addEventListener("click", function () {
                var emailTbl = document.createElement("table");
                emailTbl.style.cssText = tbl.style.cssText;
                var list = getSorted();

                /* account name / number row, always on top, from the
                   order-details page meta (same helper used elsewhere
                   on this page for Account Number / order info) */
                var m = meta();
                if (m.name || m.acct) {
                    var acctRow = document.createElement("tr");
                    var acctTd  = document.createElement("td");
                    acctTd.colSpan = 5;
                    acctTd.style.cssText =
                        "padding:8px 10px;background:#1a1a2e;color:#fff;" +
                        "font-weight:700;font-size:13px";
                    var acctParts = [];
                    if (m.name) acctParts.push("Account: " + m.name);
                    if (m.acct) acctParts.push("Account #: " + m.acct);
                    acctTd.textContent = acctParts.join("   |   ");
                    acctRow.appendChild(acctTd);
                    emailTbl.appendChild(acctRow);
                }

                /* summary row above the table if we have totals */
                if (orderTotal || netWeight) {
                    var sumRow = document.createElement("tr");
                    var sumTd  = document.createElement("td");
                    sumTd.colSpan = 5;
                    sumTd.style.cssText =
                        "padding:8px 10px;background:#1a1a2e;color:#fff;" +
                        "font-weight:700;font-size:13px";
                    var sumParts = [];
                    if (orderTotal) sumParts.push("Order Total: " + orderTotal);
                    if (netWeight)  sumParts.push("Net Weight: "  + netWeight);
                    sumTd.textContent = sumParts.join("   |   ");
                    sumRow.appendChild(sumTd);
                    emailTbl.appendChild(sumRow);
                }

                var eHRow = document.createElement("tr");
                eHRow.style.cssText = "background:#1a1a2e";
                ["Part Number","Description","Qty","Cost","Extended"].forEach(function (h) {
                    var th = document.createElement("th");
                    th.textContent = h;
                    th.style.cssText =
                        "padding:9px 10px;text-align:left;color:#fff;" +
                        "white-space:nowrap;border-right:1px solid #2d2d4e;" +
                        "font-weight:700;font-size:13px";
                    eHRow.appendChild(th);
                });
                emailTbl.appendChild(eHRow);
                list.forEach(function (i, idx) {
                    var isDup = counts[i.part] > 1;
                    var tr = document.createElement("tr");
                    tr.style.background = isDup ? "#ffd6d6" :
                        (idx % 2 === 0 ? "#ffffff" : "#ddeeff");
                    [i.part, i.desc, i.qty, i.cost, i.ext].forEach(function (v) {
                        var td = document.createElement("td");
                        td.textContent = v;
                        td.style.cssText =
                            "padding:7px 10px;border-bottom:1px solid #e8e8e8;" +
                            "vertical-align:top;white-space:nowrap";
                        tr.appendChild(td);
                    });
                    emailTbl.appendChild(tr);
                });
                try {
                    navigator.clipboard.write([
                        new ClipboardItem({
                            "text/html": new Blob([emailTbl.outerHTML], { type: "text/html" })
                        })
                    ]).then(function () {
                        bCopyHtml.textContent = "\u2713 Copied!";
                        setTimeout(function(){ bCopyHtml.textContent = "Copy (Email)"; }, 2000);
                    });
                } catch (e) {
                    alert("HTML copy not supported on this browser.");
                }
            });

            bClose.addEventListener("click", function () {
                document.body.removeChild(ov);
            });
        }

        /* ============================================================
           REMOTE ORDER RMA EMAIL  (added)
           Its own action on the remote order screen (see PAGE.isRemote
           actions below). Pick items, a return reason and a return qty
           for each, then build the same RMA email the Order page uses
           (to smareturns@smalink.com). Account name / number / order #
           are prefilled from meta() when found and are editable, since
           the remote order screen may not expose them.
        ============================================================ */
        /* Account name / number / order # for the remote order screen.
           1) meta() -- the same lookup the Order page RMA uses.
           2) If that finds nothing (the remote form lacks those elements),
              scan the page (and same-origin frames) for text in the
              "123456 - Company Name" or "Company Name (123456)" format,
              checking spans, labels, cells, text inputs and selected
              dropdown options, skipping the item grid. */
        function remoteAcctInfo() {
            var m = meta();
            var out = { acct: m.acct || "", name: m.name || "", ord: m.ord || "" };
            if (out.acct && out.name) return out;

            var docs = [document];
            for (var fi = 0; fi < window.frames.length; fi++) {
                try { if (window.frames[fi].document) docs.push(window.frames[fi].document); }
                catch (e) {}
            }
            var re1 = /^(\d{5,7})\s*[-–]\s*(\S.{1,100})$/;
            var re2 = /^(\S.{1,100}?)\s*\(\s*(\d{5,7})\s*\)$/;
            var found = null;
            docs.forEach(function (d) {
                if (found) return;
                var nodes = [];
                try {
                    nodes = Array.prototype.slice.call(d.querySelectorAll(
                        "span,label,td,div,a,b,strong,h1,h2,h3,h4,input[type=text],select"));
                } catch (e) {}
                for (var ni = 0; ni < nodes.length && !found; ni++) {
                    var n = nodes[ni];
                    try { if (n.closest("tr.gridrow,tr.altgridrow")) continue; } catch (e) {}
                    var t = "";
                    if (n.tagName === "INPUT") t = n.value || "";
                    else if (n.tagName === "SELECT")
                        t = (n.options && n.selectedIndex > -1 && n.options[n.selectedIndex])
                            ? n.options[n.selectedIndex].text : "";
                    else {
                        if (n.children && n.children.length > 2) continue;
                        t = n.innerText || n.textContent || "";
                    }
                    t = String(t).replace(/\s+/g, " ").trim();
                    if (!t || t.length > 140) continue;
                    var a = t.match(re1);
                    if (a) { found = { acct: a[1], name: a[2].trim() }; break; }
                    var b = t.match(re2);
                    if (b) { found = { acct: b[2], name: b[1].trim() }; break; }
                }
            });
            if (found) {
                if (!out.acct) out.acct = found.acct;
                if (!out.name) out.name = found.name;
            }
            return out;
        }

        function remoteOrderRma() {
            /* read line items the same way the Order Viewer does */
            var docs = [document];
            for (var fi = 0; fi < window.frames.length; fi++) {
                try { if (window.frames[fi].document) docs.push(window.frames[fi].document); }
                catch (e) {}
            }
            var partRows = [];
            docs.forEach(function (d) {
                try {
                    d.querySelectorAll("tr.altgridrow,tr.gridrow").forEach(function (r) {
                        if (r.querySelector(
                            "span[id*='lblItemId'],span[id*='lblItemDesc']," +
                            "span[id*='lblItemDescription']"
                        )) partRows.push(r);
                    });
                } catch (e) {}
            });
            var viewItems = partRows.map(function (r) {
                return {
                    part: txt(r.querySelector("span[id*='lblItemId']") || r.querySelector("b")),
                    desc: txt(r.querySelector("span[id*='lblItemDesc']") ||
                              r.querySelector("span[id*='lblItemDescription']")),
                    qty:  txt(r.querySelector("span[id*='lblUnitQuantity']")) || ""
                };
            });
            if (!viewItems.length) { alert("No items found on this page."); return; }
            viewItems.sort(function (a, b) {
                return a.part.localeCompare(b.part, undefined,
                    { numeric: true, sensitivity: "base" });
            });
            function getSorted() { return viewItems; }

            var m = remoteAcctInfo();
            var REASONS = ["", "Damaged in Transit", "Defective", "Ordered in Error",
                           "Overage", "Shortage", "Wrong Part Shipped"];

            function cleanQty(s) {
                return String(s || "").replace(/[^\d.]/g, "").replace(/\.0+$/, "");
            }

            var p   = makePanel("RMA Email");
            var pan = p.panel;
            var body = el("div", S.scroll);

            /* account name / number -- read-only, pulled from the page.
               Only if the page gives us nothing do we show boxes to type in. */
            var name = m.name || "", acct = m.acct || "";
            var inName = null, inAcct = null;
            if (name || acct) {
                var acctLine = el("div",
                    "font-size:13px;font-weight:700;color:#1a1a2e;background:#f0f0f8;" +
                    "border-radius:8px;padding:7px 10px;margin-bottom:6px");
                acctLine.textContent = name + (acct ? "  (" + acct + ")" : "");
                body.appendChild(acctLine);
            } else {
                function field(label) {
                    var inp = el("input",
                        "width:100%;box-sizing:border-box;padding:7px;font-size:16px;" +
                        "border:1px solid #bbb;border-radius:8px;margin-bottom:6px");
                    inp.type = "text"; inp.placeholder = label;
                    body.appendChild(inp);
                    return inp;
                }
                inName = field("Account Name");
                inAcct = field("Account Number");
            }

            var hint = el("div", S.sep);
            hint.textContent = "Check items to return — select a reason for each";
            body.appendChild(hint);

            /* item rows */
            var rows = [];
            getSorted().forEach(function (i) {
                var q = cleanQty(i.qty);

                var row = el("div",
                    S.row + ";background:#fafafa;border:1.5px solid #ddd");
                var cb = el("input",
                    "width:20px;height:20px;flex:0 0 auto;margin-top:2px;cursor:pointer");
                cb.type = "checkbox";

                var right  = el("div", "flex:1;min-width:0");
                var topRow = el("div",
                    "display:flex;align-items:center;gap:8px;overflow:hidden");
                var main = el("span",
                    "flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap");
                main.textContent = (q ? q + " × " : "") + i.part;

                var qtyIn = el("input",
                    "display:none;width:54px;padding:4px 6px;font-size:16px;" +
                    "border:1px solid #bbb;border-radius:7px;text-align:center");
                qtyIn.type = "number"; qtyIn.value = q; qtyIn.min = "1";
                if (q) qtyIn.max = q;

                topRow.appendChild(main);
                topRow.appendChild(qtyIn);
                right.appendChild(topRow);

                var desc = el("div",
                    "font-size:12px;color:#666;margin-top:2px;white-space:nowrap;" +
                    "overflow:hidden;text-overflow:ellipsis");
                desc.textContent = i.desc;
                right.appendChild(desc);

                var sel = el("select",
                    "display:none;width:100%;margin-top:8px;padding:7px;font-size:16px;" +
                    "border-radius:8px;border:1px solid #bbb;background:#fff");
                REASONS.forEach(function (x) {
                    var o = document.createElement("option");
                    o.textContent = x; sel.appendChild(o);
                });
                right.appendChild(sel);

                row.appendChild(cb);
                row.appendChild(right);
                body.appendChild(row);

                cb.addEventListener("change", function () {
                    sel.style.display   = cb.checked ? "block"        : "none";
                    qtyIn.style.display = cb.checked ? "inline-block" : "none";
                    if (!cb.checked) { sel.value = ""; qtyIn.value = q; }
                });

                rows.push({ cb: cb, qtyIn: qtyIn, sel: sel, qty: q,
                            part: i.part, desc: i.desc });
            });

            pan.appendChild(body);

            /* footer */
            var foot = el("div", S.foot);
            var bAll = el("button", S.btn);
            bAll.textContent = "Select All";
            var bCa = el("button", S.btnDanger);
            bCa.textContent = "Cancel";
            var bOk = el("button", S.btnPri);
            bOk.textContent = "📦  Create RMA Email";
            foot.appendChild(bAll); foot.appendChild(bCa); foot.appendChild(bOk);
            pan.sealFooter(foot);

            var allOn = false;
            bAll.addEventListener("click", function () {
                allOn = !allOn;
                rows.forEach(function (r) {
                    r.cb.checked = allOn;
                    r.cb.dispatchEvent(new Event("change"));
                });
                bAll.textContent = allOn ? "Select None" : "Select All";
            });
            bCa.addEventListener("click", p.close);

            bOk.addEventListener("click", function () {
                var picked = rows.filter(function (r) { return r.cb.checked; });
                if (!picked.length) { alert("Select at least one item."); return; }

                var rName = inName ? inName.value.trim() : name;
                var rAcct = inAcct ? inAcct.value.trim() : acct;
                if (!rName) { alert("Enter the account name."); return; }

                var lines = picked.map(function (r) {
                    var qv = parseFloat(r.qtyIn.value);
                    var q  = (qv > 0) ? String(r.qtyIn.value).trim() : r.qty;
                    var rsn = r.sel.value ? " — " + r.sel.value : "";
                    return q + " — " + r.part + " — " +
                           String(r.desc || "").substring(0, 30) + rsn;
                });

                p.close();
                compose(
                    "smareturns@smalink.com",
                    "RMA for " + rName,
                    "RMA for " + rName +
                    "\nAccount Number: " + rAcct +
                    "\n\n" + lines.join("\n") +
                    "\n\nPlease email me any return paperwork and call tags as needed."
                );
            });
        }

        /* ============================================================
           ACTION DEFINITIONS  — page-aware
        ============================================================ */

        /* Actions always visible (search tools work anywhere) */
        var searchActions = [
            {
                label: "🔍  PN Search",
                fn: function (typed) {
                    var q = (typed || (window.getSelection ? window.getSelection().toString() : "")).trim();
                    if (!q) q = prompt("Part Number", "");
                    if (!q) return;
                    location = "https://www.smalink.com/c?search=" + encodeURIComponent(q);
                    window.open(
                        "https://wc.smalink.net/common/inventory/itemlookup.aspx?searchstring=" +
                        encodeURIComponent(q)
                    );
                }
            },
            {
                label: "👤  Customer Search",
                fn: function (typed) {
                    var q = typed || prompt("Customer", "");
                    if (q) location =
                        "https://wc.smalink.net/common/customers/shiptolisting.aspx?searchstring=" +
                        encodeURIComponent(q);
                }
            },
            {
                label: "📦  Order #",
                fn: function (typed) {
                    var q = typed || prompt("Order Number", "");
                    if (q) location =
                        "https://wc.smalink.net/common/OrderDetails.aspx?OrderId=" +
                        encodeURIComponent(q);
                }
            },
            {
                label: "🧾  Invoice #",
                fn: function (typed) {
                    var q = typed || prompt("Invoice Number", "");
                    if (q) location =
                        "https://wc.smalink.net/common/invoicedetails.aspx?invoiceid=" +
                        encodeURIComponent(q);
                }
            }
        ];
        /* one box + 4 buttons (2026-11-26): the same 4 searches, less room and fewer steps */
        var globalActions = [{ search: searchActions }];

        /* Actions that only show on specific pages */
        var pageActions = [];

        /* Shared: extract part number from whatever is visible on the page */
        function detectPN() {
            /* 0 — ItemID in URL query string (ItemDetail page) */
            var urlMatch = location.search.match(/[?&]itemid=([^&]+)/i);
            if (urlMatch) return decodeURIComponent(urlMatch[1]).trim();
            var selectors = [
                "#ctl00_cp1_lblItemIdWeb",
                "#ctl00_cp1_lblItemID",
                "#ctl00_cp1_lblItemId",
                "#ctl00_cp1_lblItemNumber",
                "#ctl00_cp1_lblPartNumber",
                "#lblPopupTitle",
                "#ctl00_cp1_lblPopupTitle",
                "#ctl00_cp1_FormView1_lblItemIdWeb",
                "#ctl00_cp1_FormView1_lblItemID"
            ];
            for (var si = 0; si < selectors.length; si++) {
                var found = qs(selectors[si]);
                if (found) {
                    var v = txt(found).replace(/^item\s*[-\u2013]\s*/i, "").trim();
                    if (v) return v;
                }
            }

            /* 2 — Page <title> tag: often "Item Lookup - 800-3PS200 - Web Connect" */
            var pageTitle = document.title || "";
            var titleMatch = pageTitle.match(
                /[-\u2013]\s*([A-Z0-9][A-Z0-9\-]{2,})\s*[-\u2013]/i
            );
            if (titleMatch) return titleMatch[1].trim();

            /* 3 — Scan headings and bold tags for "Item - XXXXX" pattern.
                   Use only the direct/own text to avoid picking up child content. */
            var candidates = qsa("h1,h2,h3,h4,span,b,label,div.page-title");
            for (var ci = 0; ci < candidates.length; ci++) {
                /* own text only — skip elements with many children */
                var node = candidates[ci];
                var ownTxt = "";
                node.childNodes.forEach(function (n) {
                    if (n.nodeType === 3) ownTxt += n.nodeValue;
                });
                ownTxt = ownTxt.trim();
                if (/^item\s*[-\u2013]\s*\S+/i.test(ownTxt) && ownTxt.length < 60) {
                    return ownTxt.replace(/^item\s*[-\u2013]\s*/i, "").trim();
                }
                /* also catch bare part-number-looking strings in headings */
                if (/^[A-Z]{1,5}[\-]?\d[\w\-]{2,}$/i.test(ownTxt) && ownTxt.length < 30) {
                    return ownTxt;
                }
            }

            /* 4 — Selected text on the page */
            var sel = window.getSelection ? window.getSelection().toString().trim() : "";
            if (sel && sel.length < 40 && !/\s{2}/.test(sel)) return sel;

            return "";
        }

        /* If on an order page, show a scrollable list of all parts to pick from.
           Otherwise try to auto-detect, then fall back to a text prompt.        */
        function etaAction() {
            /* On order page — build a part picker from the order lines */
            if (PAGE.isOrder) {
                var orderItems = items();
                if (orderItems.length) {
                    var pp = makePanel("Select Part for ETA");
                    var pan = pp.panel;

                    var scroll = el("div", S.scroll);

                    orderItems.forEach(function (i) {
                        var rowBg  = i.bo ? "#ffe5e5" : i.ds === "C" ? "#fff8dc" : "#fff";
                        var rowBdr = i.bo ? "#cc0000" : i.ds === "C" ? "#d4a017" : "#eee";

                        var row = el("div",
                            "padding:11px 14px;border-bottom:2px solid " + rowBdr + ";" +
                            "cursor:pointer;font-size:14px;display:flex;" +
                            "flex-direction:column;gap:2px;background:" + rowBg);

                        var pnLine = el("div",
                            "font-weight:700;color:#1a1a2e;display:flex;align-items:center;gap:8px");
                        var pnTxt = el("span", "");
                        pnTxt.textContent = i.pn;
                        pnLine.appendChild(pnTxt);

                        if (i.ds) {
                            var badge = el("span",
                                "font-size:11px;font-weight:700;padding:2px 7px;" +
                                "border-radius:6px;letter-spacing:.4px;" +
                                (i.bo
                                    ? "background:#cc0000;color:#fff"
                                    : i.ds === "C"
                                        ? "background:#d4a017;color:#fff"
                                        : "background:#ddd;color:#444"));
                            badge.textContent = i.ds;
                            pnLine.appendChild(badge);
                        }

                        var descLine = el("div", "font-size:12px;color:#666");
                        descLine.textContent = (i.qt ? i.qt + " × " : "") + i.sd;

                        row.appendChild(pnLine);
                        row.appendChild(descLine);

                        row.addEventListener("click", function () {
                            pp.close();
                            etaPicker(i.pn);
                        });
                        row.addEventListener("touchstart", function () {
                            row.style.filter = "brightness(0.93)";
                        }, { passive: true });
                        row.addEventListener("touchend", function () {
                            row.style.filter = "";
                        }, { passive: true });

                        scroll.appendChild(row);
                    });

                    pan.appendChild(scroll);

                    var foot = el("div", S.foot);
                    var bCa  = el("button", S.btnDanger); bCa.textContent = "Cancel";
                    bCa.addEventListener("click", pp.close);
                    foot.appendChild(bCa);
                    pan.sealFooter(foot);
                    return;
                }
            }

            /* On item lookup or anywhere else — try to auto-detect, then prompt */
            var pn = detectPN();
            if (!pn) pn = prompt("Part Number", "");
            if (!pn) return;
            etaPicker(pn);
        }

        if (PAGE.isOrder) {
            pageActions.push(
                { label: "📋  Order / RMA / ETA / Tech Email", fn: orderOrRma }
            );
        }

        /* ============================================================
           INVOICE META EXTRACTION
        ============================================================ */
        function invMeta() {
            var inv = "", name = "", ord = "", carrier = "", tracking = "";
            /* Invoice # */
            var tbl = qs("#ctl00_cp1_DetailsView1");
            if (tbl) {
                qsa("tr", tbl).forEach(function (r) {
                    var label = r.cells && r.cells[0] ? txt(r.cells[0]) : "";
                    var val   = r.cells && r.cells[1] ? txt(r.cells[1]) : "";
                    if (label.indexOf("Invoice #") > -1) inv      = val;
                    if (label.indexOf("Shipped To") > -1) name    = val;
                    if (label.indexOf("Carrier") > -1) carrier    = val;
                });
            }
            /* Tracking # has its own span */
            var trkEl = qs("#ctl00_cp1_DetailsView1_lblTrackingNumber");
            if (trkEl) tracking = txt(trkEl);
            /* Order # */
            var ordEl = qs("#ctl00_cp1_DetailsView1_lblSourceId");
            if (ordEl) ord = txt(ordEl);
            return { inv: inv, name: name, ord: ord, carrier: carrier, tracking: tracking };
        }

        /* ============================================================
           INVOICE ITEMS EXTRACTION
        ============================================================ */
        function invItems() {
            var a = [];
            qsa("#ctl00_cp1_GridView1 tr.gridrow, #ctl00_cp1_GridView1 tr.altgridrow").forEach(function (r) {
                var pnEl = r.querySelector("span[id*='lblItem'] b");
                var sdEl = r.querySelector("span[id*='lblItemDesc']");
                if (!pnEl) return;
                /* qty shipped — visible-phone div or hidden-phone td */
                var qtEl = r.querySelector(".hidden-phone:nth-child(4)");
                var qt   = qtEl ? txt(qtEl).replace(/[^\d.]/g, "").replace(/\.0+$/, "") : "";
                if (!qt) {
                    /* fallback: parse mobile div "Qty Shipped: 50.000" */
                    var mob = r.querySelector(".hidden-desktop");
                    if (mob) {
                        var divs = qsa("div", mob);
                        divs.forEach(function (d) {
                            var t = txt(d);
                            if (t.indexOf("Qty Shipped") > -1)
                                qt = t.replace(/[^\d.]/g, "").replace(/\.0+$/, "");
                        });
                    }
                }
                a.push({
                    pn: txt(pnEl),
                    sd: sdEl ? txt(sdEl).substring(0, 30) : "",
                    qt: qt || "1"
                });
            });
            a.sort(function (x, y) {
                return x.pn.localeCompare(y.pn, undefined, { numeric: true });
            });
            return a;
        }

        /* ============================================================
           INVOICE ACTION  —  RMA / Tech / Tracking tabs
        ============================================================ */
        function invoiceAction() {
            var m  = invMeta();
            var it = invItems();

            if (!it.length && !m.tracking) {
                alert("No invoice items found on this page.");
                return;
            }

            var p   = makePanel("Invoice Actions — " + (m.name || "Invoice"));
            var pan = p.panel;

            /* ── Segmented toggle: RMA | Tech | Tracking ── */
            var IMODES = [
                { key: "rma",      label: "RMA"      },
                { key: "tech",     label: "Tech"      },
                { key: "tracking", label: "Tracking"  }
            ];
            var curIMode = "rma";

            var segWrap = el("div",
                "padding:8px 10px;border-bottom:1px solid #e0e0e0;background:#f5f5f8;" +
                "flex-shrink:0;display:flex;gap:0;border-radius:0");

            var iSegBtns = {};
            IMODES.forEach(function (m2, idx) {
                var last = idx === IMODES.length - 1;
                var b = el("button",
                    "flex:1;min-height:36px;font-size:13px;font-weight:700;" +
                    "border:1.5px solid #1a1a2e;cursor:pointer;transition:background .12s;" +
                    "border-radius:" +
                        (idx === 0 ? "8px 0 0 8px" : last ? "0 8px 8px 0" : "0") +
                    ";margin-left:" + (idx === 0 ? "0" : "-1.5px"));
                b.textContent = m2.label;
                iSegBtns[m2.key] = b;
                b.addEventListener("click", function () { setIMode(m2.key); });
                segWrap.appendChild(b);
            });
            pan.appendChild(segWrap);

            /* ── Hint ── */
            var iHint = el("div",
                "padding:5px 12px;font-size:11px;color:#777;background:#fafafa;" +
                "border-bottom:1px solid #ebebeb;flex-shrink:0");
            pan.appendChild(iHint);

            /* ── Item list (RMA / Tech) ── */
            var iList = el("div", S.scroll);
            pan.appendChild(iList);

            /* ── Tracking panel ── */
            var iTrackDiv = el("div", S.scroll + ";padding:10px 12px;display:none");
            pan.appendChild(iTrackDiv);

            /* ── Footer ── */
            var iFoot = el("div",
                "padding:8px 10px;border-top:1px solid #e0e0e0;background:#fafafa;" +
                "flex-shrink:0;display:flex;flex-direction:column;gap:6px");

            var iFootRow = el("div", "display:flex;gap:4px");
            var iBtnOk = el("button", S.btnPri);
            var iBtnCopy = el("button", S.btn); iBtnCopy.textContent = "📋 Copy";
            var iBtnOutlook = el("button", S.btn); iBtnOutlook.textContent = "🔍 Mail";
            var iBtnCa  = el("button", S.btnDanger);  iBtnCa.textContent  = "Cancel";
            iBtnCopy.style.display    = "none";
            iBtnOutlook.style.display = "none";
            /* compact style so all 4 fit on one row */
            [iBtnOk, iBtnCopy, iBtnOutlook, iBtnCa].forEach(function (b) {
                b.style.fontSize   = "12px";
                b.style.padding    = "5px 4px";
                b.style.minHeight  = "32px";
                b.style.flex       = "1 1 0";
                b.style.minWidth   = "0";
                iFootRow.appendChild(b);
            });
            iFoot.appendChild(iFootRow);
            pan.sealFooter(iFoot);

            /* ── Build item rows ── */
            function buildIList() {
                iList.innerHTML = "";
                it.forEach(function (i) {
                    var row = el("div",
                        S.row + ";background:#fafafa;border:1.5px solid #ddd");
                    var cb = el("input",
                        "width:20px;height:20px;flex:0 0 auto;margin-top:2px;cursor:pointer");
                    cb.type = "checkbox";

                    var right  = el("div", "flex:1;min-width:0");

                    var topRow = el("div",
                        "display:flex;align-items:center;gap:8px;overflow:hidden");

                    var main   = el("div",
                        "flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px");
                    main.textContent = i.qt + " × " + i.pn;

                    /* qty override input (shown when checked in RMA mode) */
                    var qtyIn = el("input",
                        "display:none;width:54px;padding:4px 6px;font-size:13px;" +
                        "border:1px solid #bbb;border-radius:7px;text-align:center");
                    qtyIn.type = "number"; qtyIn.value = i.qt; qtyIn.min = "1";

                    topRow.appendChild(main);
                    topRow.appendChild(qtyIn);
                    right.appendChild(topRow);

                    var desc = el("div", "font-size:12px;color:#666;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis");
                    desc.textContent = i.sd;
                    right.appendChild(desc);

                    /* RMA reason dropdown */
                    var sel = el("select",
                        "display:none;width:100%;margin-top:8px;padding:7px;font-size:13px;" +
                        "border-radius:8px;border:1px solid #bbb;background:#fff");
                    ["", "Damaged in Transit", "Defective", "Ordered in Error",
                     "Overage", "Shortage", "Wrong Part Shipped"
                    ].forEach(function (x) {
                        var o = document.createElement("option");
                        o.textContent = x; sel.appendChild(o);
                    });
                    right.appendChild(sel);

                    row.appendChild(cb);
                    row.appendChild(right);
                    iList.appendChild(row);

                    cb._sel   = sel;
                    cb._qtyIn = qtyIn;
                    cb._item  = i;

                    cb.addEventListener("change", function () {
                        if (curIMode === "rma") {
                            sel.style.display   = cb.checked ? "block"        : "none";
                            qtyIn.style.display = cb.checked ? "inline-block" : "none";
                            if (!cb.checked) { sel.value = ""; qtyIn.value = i.qt; }
                        }
                    });
                });
            }

            /* ── Build tracking panel ── */
            function buildITrackingPanel() {
                iTrackDiv.innerHTML = "";
                var lines = [];
                if (m.inv)  lines.push("Invoice #" + m.inv);
                if (m.name) lines.push(m.name);
                if (m.ord)  lines.push("Order #" + m.ord);
                lines.push("");

                if (m.tracking) {
                    /* carrier → URL */
                    var CARRIERS = [
                        { key:"UPS",          fn:function(n){ return "https://www.ups.com/track?tracknum="+n; }},
                        { key:"FEDEX FREIGHT",fn:function(n){ return "https://www.fedexfreight.com/fedextrack/?trknbr="+n+"&trkqual=~"+n+"~FDFR"; }},
                        { key:"FEDEX",        fn:function(n){ return "https://www.fedex.com/fedextrack/?trknbr="+n; }},
                        { key:"USPS",         fn:function(n){ return "https://tools.usps.com/go/TrackConfirmAction?qtc_tLabels1="+n; }},
                        { key:"SOUTHEASTERN", fn:function(n){ return "https://www.sefl.com/webconnect/tracing?Type=PN&RefNum1="+n; }},
                        { key:"SEFL",         fn:function(n){ return "https://www.sefl.com/webconnect/tracing?Type=PN&RefNum1="+n; }},
                        { key:"ESTES",        fn:function(n){ return "https://www.estesexpress.com/myestes/tracking?pro="+n; }},
                        { key:"AVERITT",      fn:function(n){ return "https://www.averittexpress.com/trk.action?type=P&id="+n; }},
                        { key:"SAIA",         fn:function(n){ return "https://www.saia.com/track/details;pro="+n; }},
                        { key:"OLD DOMINION", fn:function(n){ return "https://www.odfl.com/Trace/TraceAction.do?pro="+n; }},
                        { key:"ODW",          fn:function(n){ return "https://www.odfl.com/Trace/TraceAction.do?pro="+n; }},
                        { key:"DAYTON",       fn:function(n){ return "https://tools.daytonfreight.com/tracking/detail/"+n; }},
                        { key:"AAA COOPER",   fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                        { key:"AAA-COOPER",   fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                        { key:"AAACOOPER",    fn:function(n){ return "https://www.aaacooper.com/Transit/ProTrackResults.aspx?ProNum="+n; }},
                        { key:"XPO",          fn:function(n){ return "https://ext-web.ltl-xpo.com/public-app/shipments?referenceNumber="+n; }},
                        { key:"CONWAY",       fn:function(n){ return "https://ext-web.ltl-xpo.com/public-app/shipments?referenceNumber="+n; }},
                        { key:"N&M",          fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                        { key:"N & M",        fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                        { key:"NMTRANSFER",   fn:function(n){ return "https://www.nmtransfer.com/quickTrack?pro="+n; }},
                        { key:"SPEE-DEE",     fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }},
                        { key:"SPEEDEE",      fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }},
                        { key:"SPEED-DEE",    fn:function(n){ return "https://speedeedelivery.com/track-a-shipment/?trackingNumber="+n; }}
                    ];
                    function getITrackUrl(carrier, num) {
                        var cu = (carrier||"").toUpperCase();
                        for (var i=0;i<CARRIERS.length;i++) {
                            if (cu.indexOf(CARRIERS[i].key)>-1) return CARRIERS[i].fn(num);
                        }
                        return null;
                    }

                    var url = getITrackUrl(m.carrier, m.tracking);
                    var card = el("div","border:1.5px solid #dde;border-radius:12px;padding:12px;margin-bottom:10px;background:#fafafa");

                    var cRow = el("div","font-size:14px;font-weight:700;color:#1a1a2e;margin-bottom:8px");
                    cRow.textContent = "🚛  " + (m.carrier || "Unknown Carrier");
                    card.appendChild(cRow);

                    if (url) {
                        var a = el("a","font-size:15px;font-weight:700;color:#1565c0;text-decoration:underline;word-break:break-all;display:block;margin-bottom:4px");
                        a.textContent = m.tracking; a.href = url; a.target = "_blank";
                        card.appendChild(a);
                        lines.push((m.carrier||"Carrier") + ": " + m.tracking);
                        lines.push(url);
                    } else {
                        var sp = el("span","font-size:15px;font-weight:700;color:#333;word-break:break-all;display:block;margin-bottom:2px;user-select:all");
                        sp.textContent = m.tracking; card.appendChild(sp);
                        var note = el("div","font-size:11px;color:#999;margin-bottom:4px");
                        note.textContent = "Tap and hold to copy"; card.appendChild(note);
                        lines.push((m.carrier||"Carrier") + ": " + m.tracking);
                    }

                    if (m.inv) {
                        var meta3 = el("div","font-size:12px;color:#888");
                        meta3.textContent = "Invoice #" + m.inv + (m.ord ? "  · Order #" + m.ord : "");
                        card.appendChild(meta3);
                    }
                    iTrackDiv.appendChild(card);
                } else {
                    var noTrk = el("div","padding:20px;text-align:center;font-size:13px;color:#888");
                    noTrk.textContent = "No tracking number found on this invoice.";
                    iTrackDiv.appendChild(noTrk);
                }

                iTrackDiv._textLines = lines;
            }

            /* ── Mode switcher ── */
            function setIMode(mode) {
                curIMode = mode;
                IMODES.forEach(function (m2) {
                    var b = iSegBtns[m2.key];
                    if (m2.key === mode) { b.style.background = "#1a1a2e"; b.style.color = "#fff"; }
                    else                 { b.style.background = "#fff";    b.style.color = "#1a1a2e"; }
                });

                iHint.textContent =
                    mode === "rma"      ? "Check items to return — select a reason for each" :
                    mode === "tech"     ? "Check items needing Tech Help" :
                                          "Shipment tracking info for this invoice";

                if (mode === "tracking") {
                    iList.style.display        = "none";
                    iTrackDiv.style.display    = "";
                    iBtnCopy.style.display     = "";
                    iBtnOutlook.style.display  = "";
                    if (!iTrackDiv._textLines) buildITrackingPanel();
                    iBtnOk.innerHTML = '<span style="display:inline-flex;align-items:center;justify-content:center;' +
                        'width:18px;height:18px;background:#25d366;border-radius:4px;' +
                        'font-size:12px;line-height:1;margin-right:5px;">💬</span>Text To';
                } else {
                    iList.style.display        = "";
                    iTrackDiv.style.display    = "none";
                    iBtnCopy.style.display     = "none";
                    iBtnOutlook.style.display  = "none";
                    /* reset RMA dropdowns and qty inputs if switching away */
                    qsa("input[type=checkbox]", iList).forEach(function (c) {
                        if (!c._sel) return;
                        if (mode === "rma" && c.checked) {
                            c._sel.style.display   = "block";
                            if (c._qtyIn) c._qtyIn.style.display = "inline-block";
                        } else {
                            c._sel.style.display   = "none";
                            c._sel.value = "";
                            if (c._qtyIn) { c._qtyIn.style.display = "none"; c._qtyIn.value = c._item.qt; }
                        }
                    });
                    iBtnOk.textContent =
                        mode === "rma"  ? "📦  Create RMA Email" :
                                          "🔧  Send Tech Help Email";
                }
            }

            /* ── Copy button ── */
            iBtnCopy.addEventListener("click", function () {
                var lines = iTrackDiv._textLines || [];
                if (!lines.length) { alert("No tracking info to copy."); return; }
                copyText(lines.join("\n").trim(), function () {
                    iBtnCopy.textContent = "✓ Copied!";
                    setTimeout(function () { iBtnCopy.textContent = "📋 Copy"; }, 2000);
                });
            });

            iBtnOutlook.addEventListener("click", function () {
                var q = m.ord || m.inv || "";
                if (!q) { alert("No order/invoice number found."); return; }
                copyText(q, function () {
                    alert("Order number copied!\nPaste to search in Outlook.");
                    location.href = "ms-outlook://search";
                }, function () {
                    alert("Order number copied!\nPaste to search in Outlook.");
                    location.href = "ms-outlook://search";
                });
            });

            /* ── Primary button ── */
            iBtnOk.addEventListener("click", function () {
                var im = invMeta(); /* re-read in case page loaded async */

                if (curIMode === "tracking") {
                    var lines = iTrackDiv._textLines || [];
                    if (!lines.length) { alert("No tracking info loaded yet."); return; }
                    var body2 = lines.join("\n").trim();
                    var sms = /ipad|iphone|ipod/i.test(navigator.userAgent)
                        ? "sms:&body=" + encodeURIComponent(body2)
                        : "sms:?body=" + encodeURIComponent(body2);
                    location.href = sms;
                    return;
                }

                var checked = qsa("input[type=checkbox]:checked", iList);
                if (!checked.length) { alert("Select at least one item."); return; }

                var pns = checked.map(function (c) { return c._item.pn; });

                if (curIMode === "tech") {
                    p.close();
                    compose(
                        "smatechs@smalink.com",
                        pns.length === 1
                            ? "Tech Help For " + pns[0]
                            : "Tech Help For " + pns.join(", "),
                        "Tech Help Needed for the following parts:\n\n" + pns.join("\n") + "\n\n" +
                        "Invoice #" + im.inv + "  |  " + im.name
                    );
                    return;
                }

                /* RMA */
                var lines2 = checked.map(function (c) {
                    var q   = (c._qtyIn && c._qtyIn.value) ? c._qtyIn.value : c._item.qt;
                    var rsn = c._sel && c._sel.value ? " — " + c._sel.value : "";
                    return q + " — " + c._item.pn + " — " + c._item.sd + rsn;
                });
                p.close();
                compose(
                    "smareturns@smalink.com",
                    "RMA for " + im.name,
                    "RMA for " + im.name +
                    "\nInvoice Number: " + im.inv +
                    (im.ord ? "\nOrder Number: " + im.ord : "") +
                    "\n\n" + lines2.join("\n") +
                    "\n\nPlease email me any return paperwork and call tags as needed."
                );
            });

            iBtnCa.addEventListener("click", p.close);

            buildIList();
            setIMode("rma");
        }

        if (PAGE.isInvoice) {
            pageActions.push(
                { label: "🧾  Invoice RMA / Tech / Tracking", fn: invoiceAction }
            );
        }

        if (PAGE.isItem || PAGE.isItemDetail) {
            pageActions.push(
                { label: "⏱  ETA Email", fn: etaAction }
            );
            pageActions.push({
                label: "🔧  Tech Help Email",
                fn: function () {
                    var pn = detectPN();
                    if (!pn) pn = prompt("Part Number:", "");
                    if (!pn) return;
                    compose(
                        "smatechs@smalink.com",
                        "Tech Help For " + pn,
                        "Tech Help Needed for " + pn + "\n\n"
                    );
                }
            });
        }

        /* ============================================================
           SHOPPING CART  —  Cart Order Email
           New feature: on https://www.smalink.com/ShoppingCart, build a
           customer-service email (or export) from the current cart,
           with checkboxes controlling which details are included.
        ============================================================ */

        /* Impersonated company name / account number, from the yellow
           "CURRENTLY IMPERSONATING ..." bar at the top of the page. */
        function cartCompany() {
            var bar = qs(".ImpersonationBar");
            if (!bar) return { name: "", acct: "" };
            var t = txt(bar);
            t = t.replace(/turn\s*off\s*$/i, "").trim();
            t = t.replace(/^currently\s+impersonating\s*/i, "").trim();
            var m = t.match(/^(.*)\((\d+)\)\s*$/);
            if (m) return { name: m[1].trim(), acct: m[2].trim() };
            return { name: t, acct: "" };
        }

        /* One row per .CartItem on the page */
        function cartItems() {
            var a = [];
            qsa(".CartItem").forEach(function (r) {
                var codeEl = r.querySelector(".CartItemCode strong");
                var descEl = r.querySelector(".CartItemDesc");
                var wtEl   = r.querySelector(".CartItemWeight");
                var qtyEl  = r.querySelector(".QtyInput");
                var upEl   = r.querySelector(".CartUnitPrice");
                var extEl  = r.querySelector(".CartItemExtendedPrice");
                if (!codeEl) return;

                a.push({
                    pn:  txt(codeEl),
                    sd:  descEl ? txt(descEl) : "",
                    qt:  qtyEl ? String(qtyEl.value || "").trim() : "",
                    wt:  wtEl  ? txt(wtEl).replace(/^total\s*weight:\s*/i, "").trim() : "",
                    up:  upEl  ? txt(upEl) : "",
                    ext: extEl ? txt(extEl).replace(/^ext\.?\s*/i, "").trim() : ""
                });
            });
            return a;
        }

        /* Cart-level totals from the totals card (CART WEIGHT / SUBTOTAL) */
        function cartTotals() {
            var out = { weight: "", subtotal: "" };
            qsa(".CartTotalWrapper li").forEach(function (li) {
                var t = txt(li);
                if (/cart weight/i.test(t))
                    out.weight = t.replace(/cart weight:\s*/i, "").trim();
                if (/subtotal/i.test(t))
                    out.subtotal = t.replace(/subtotal:\s*/i, "").trim();
            });
            return out;
        }

        /* Build the plain-text body used by both the email and the
           text/csv/Excel exports, from the checked field set. */
        /* Column set + row data, in your requested order:
           Qty, Part Number, Description, Weight, Price Each, Extended.
           Qty always shows; the rest follow the checkboxes. Shared by
           the email body and every export format so they always match. */
        function buildCartRows(f) {
            var it = cartItems();
            var header = ["Qty"];
            if (f.pn)   header.push("Part Number");
            if (f.desc) header.push("Description");
            if (f.wt)   header.push("Weight");
            if (f.up)   header.push("Price Each");
            if (f.ext)  header.push("Ext.");

            var rows = it.map(function (i) {
                var row = [i.qt];
                if (f.pn)   row.push(i.pn);
                if (f.desc) row.push(i.sd);
                if (f.wt)   row.push(i.wt);
                if (f.up)   row.push(i.up);
                if (f.ext)  row.push(i.ext);
                return row;
            });
            return { header: header, rows: rows };
        }

        /* Email-only variant: Qty and Part Number are merged into one
           "10 - 803-310605" cell instead of separate columns, per Paul's
           preference for a dash between them in the email body. The
           spreadsheet exports (cartExportRows/buildCartRows) keep Qty and
           Part Number as separate columns since that's more useful there. */
        function buildCartEmailRows(f) {
            var it = cartItems();
            var header = [f.pn ? "Qty - Part Number" : "Qty"];
            if (f.desc) header.push("Description");
            if (f.wt)   header.push("Weight");
            if (f.up)   header.push("Price Each");
            if (f.ext)  header.push("Ext.");

            var rows = it.map(function (i) {
                var row = [f.pn ? (i.qt + " - " + i.pn) : i.qt];
                if (f.desc) row.push(i.sd);
                if (f.wt)   row.push(i.wt);
                if (f.up)   row.push(i.up);
                if (f.ext)  row.push(i.ext);
                return row;
            });
            return { header: header, rows: rows };
        }

        /* Space-padded, fixed-width table -- reads like a simple Excel
           grid in a monospace mail body (Outlook/most mail apps use one
           for plain text). Not used for csv/Excel exports -- those stay
           tab/comma-delimited so they paste cleanly into a spreadsheet. */
        function padTable(header, rows) {
            var widths = header.map(function (h, idx) {
                var w = String(h).length;
                rows.forEach(function (r) {
                    w = Math.max(w, String(r[idx] || "").length);
                });
                return w;
            });
            function fmtRow(r) {
                return r.map(function (v, idx) {
                    var s = String(v || "");
                    return s + Array(widths[idx] - s.length + 3).join(" ");
                }).join("").replace(/\s+$/, "");
            }
            var lines = [fmtRow(header)];
            lines.push(widths.map(function (w) {
                return Array(w + 3).join("-");
            }).join(""));
            rows.forEach(function (r) { lines.push(fmtRow(r)); });
            return lines.join("\n");
        }

        function buildCartEmailBody(f) {
            var co  = cartCompany();
            var tot = cartTotals();
            var t   = buildCartEmailRows(f);
            var lines = [];

            if (f.company && co.name) {
                lines.push("Company: " + co.name + (co.acct ? " (" + co.acct + ")" : ""));
                lines.push("");
            }

            lines.push(padTable(t.header, t.rows));

            /* Cart Totals is opt-in (unchecked by default) -- only shown
               when Paul checks it, regardless of which columns are on. */
            if (f.totals) {
                var sumParts = [];
                if (tot.weight)   sumParts.push("Cart Weight: " + tot.weight);
                if (tot.subtotal) sumParts.push("Subtotal: "    + tot.subtotal);
                if (sumParts.length) {
                    lines.push("");
                    lines.push(sumParts.join("   |   "));
                }
            }

            return lines.join("\n");
        }

        /* Rows (array of arrays) for the txt/csv/Excel exports --
           same column order/content as the email, just undelimited. */
        function cartExportRows(f) {
            var co = cartCompany();
            var t  = buildCartRows(f);
            return { rows: [t.header].concat(t.rows), company: f.company ? co.name : "" };
        }

        function cartOrderEmailAction() {
            var it = cartItems();
            if (!it.length) { alert("No items found in cart."); return; }

            var p   = makePanel("Cart Order Email");
            var pan = p.panel;
            var body = el("div", S.scroll + ";padding:14px");

            var sep = el("div", S.sep);
            sep.textContent = "INCLUDE IN EMAIL / EXPORT";
            body.appendChild(sep);

            function checkRow(labelTxt, checked) {
                var wrap = el("label",
                    "display:flex;align-items:center;gap:10px;padding:11px 10px;" +
                    "border:1.5px solid #ddd;border-radius:10px;margin-bottom:8px;" +
                    "cursor:pointer;background:#fafafa");
                var cb = el("input", "width:20px;height:20px;cursor:pointer");
                cb.type = "checkbox";
                cb.checked = checked;
                var lbl = el("span", "font-size:14px;color:#333");
                lbl.textContent = labelTxt;
                wrap.appendChild(cb);
                wrap.appendChild(lbl);
                wrap.addEventListener("click", function (ev) {
                    if (ev.target !== cb) cb.checked = !cb.checked;
                });
                body.appendChild(wrap);
                return cb;
            }

            var cbCompany = checkRow("Company Name", true);
            var cbPn      = checkRow("Part Number", true);
            var cbDesc    = checkRow("Description", true);
            var cbWt      = checkRow("Weight", false);
            var cbUp      = checkRow("Price Each", false);
            var cbExt     = checkRow("Price Extended", false);
            var cbTotals  = checkRow("Cart Totals (Weight & Subtotal)", false);


            /* preview of item count so it's clear what will be included */
            var hint = el("div", "font-size:12px;color:#888;margin-top:4px;text-align:center");
            hint.textContent = it.length + " item" + (it.length === 1 ? "" : "s") + " in cart";
            body.appendChild(hint);

            pan.appendChild(body);

            var foot = el("div", S.foot);

            /* Export button + dropdown (Copy for Excel / .txt / .csv / PDF) */
            var exportWrap = el("div", "position:relative;flex:1 1 auto");
            var bExport = el("button", S.btn);
            bExport.textContent = "Export \u25be";
            exportWrap.appendChild(bExport);

            var exportMenu = el("div",
                "display:none;position:absolute;bottom:calc(100% + 4px);left:0;right:0;" +
                "background:#fff;border:1.5px solid #ddd;border-radius:10px;" +
                "box-shadow:0 -4px 16px rgba(0,0,0,.18);z-index:9999;overflow:hidden");
            exportWrap.appendChild(exportMenu);

            function exportItem(labelTxt, handler) {
                var item = el("div",
                    "padding:11px 14px;font-size:13px;font-weight:600;cursor:pointer;" +
                    "color:#1a1a2e;border-bottom:1px solid #f0f0f0");
                item.textContent = labelTxt;
                item.addEventListener("click", function () {
                    exportMenu.style.display = "none";
                    handler();
                });
                exportMenu.appendChild(item);
            }

            function fields() {
                return {
                    company: cbCompany.checked,
                    pn:      cbPn.checked,
                    desc:    cbDesc.checked,
                    wt:      cbWt.checked,
                    up:      cbUp.checked,
                    ext:     cbExt.checked,
                    totals:  cbTotals.checked
                };
            }

            exportItem("Copy for Excel", function () {
                var data = cartExportRows(fields());
                copyText(data.rows.map(function (r) { return r.join("\t"); }).join("\n"),
                    function () {
                        bExport.textContent = "\u2713 Copied!";
                        setTimeout(function () { bExport.textContent = "Export \u25be"; }, 2000);
                    },
                    function () { alert("Copy failed."); }
                );
            });

            /* Matches SMA's own Upload Cart format exactly (tab-delimited,
               item code first, quantity second, no header row) so this file
               can be re-imported later via the UPLOAD CART button. Always
               Part Number + Qty regardless of the checkboxes above, since
               that's what the importer expects. */
            exportItem("Download .txt (Re-import)", function () {
                var it = cartItems();
                var lines = it.map(function (i) { return i.pn + "\t" + i.qt; });
                var blob = new Blob([lines.join("\n")], { type: "text/plain" });
                var url  = URL.createObjectURL(blob);
                var a    = el("a");
                a.href = url;
                a.download = "cart_reimport_" + new Date().toISOString().slice(0, 10) + ".txt";
                document.body.appendChild(a); a.click(); document.body.removeChild(a);
                setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
            });

            exportItem("Download .csv", function () {
                var data = cartExportRows(fields());
                function g(t) { return '"' + String(t || "").replace(/"/g, '""') + '"'; }
                var csv = data.rows.map(function (r) { return r.map(g).join(","); }).join("\n");
                var blob  = new Blob([csv], { type: "text/csv" });
                var url   = URL.createObjectURL(blob);
                var isIOS = /ipad|iphone|ipod/i.test(navigator.userAgent);
                if (isIOS) {
                    window.open(url, "_blank");
                } else {
                    var a = el("a");
                    a.href = url;
                    a.download = "cart_" + new Date().toISOString().slice(0, 10) + ".csv";
                    document.body.appendChild(a); a.click(); document.body.removeChild(a);
                }
                setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
            });

            exportItem("Save as PDF", function () {
                var origLabel = "Export \u25be";
                function buildPdf() {
                    var f    = fields();
                    var data = cartExportRows(f);
                    var tot  = cartTotals();
                    var doc  = new window.jspdf.jsPDF({ unit: "pt", format: "letter" });
                    var marginX = 40, y = 50;

                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(16);
                    doc.text("Cart Order Summary", marginX, y);
                    y += 24;

                    doc.setFontSize(10);
                    doc.setFont("helvetica", "normal");
                    if (data.company) { doc.text("Company: " + data.company, marginX, y); y += 14; }

                    var sumParts = [];
                    if (f.totals) {
                        if (tot.weight)   sumParts.push("Cart Weight: " + tot.weight);
                        if (tot.subtotal) sumParts.push("Subtotal: "    + tot.subtotal);
                    }
                    if (sumParts.length) {
                        doc.setFont("helvetica", "bold");
                        doc.text(sumParts.join("     "), marginX, y);
                        y += 10;
                        doc.setFont("helvetica", "normal");
                    }

                    doc.autoTable({
                        startY: y + 10,
                        margin: { left: marginX, right: marginX },
                        head: [data.rows[0]],
                        body: data.rows.slice(1),
                        styles: { font: "helvetica", fontSize: 9, cellPadding: 5, valign: "top" },
                        headStyles: { fillColor: [26, 26, 46], textColor: 255, fontStyle: "bold" }
                    });

                    var todayStr = new Date().toISOString().slice(0, 10);
                    var safeName = (data.company || "cart")
                        .trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "_");
                    var fname = safeName + "_" + todayStr + ".pdf";
                    var blob  = doc.output("blob");
                    var isIOS = /ipad|iphone|ipod/i.test(navigator.userAgent);

                    function fallbackOpenOrDownload() {
                        var url = URL.createObjectURL(blob);
                        if (isIOS) {
                            window.open(url, "_blank");
                        } else {
                            var a = el("a");
                            a.href = url;
                            a.download = fname;
                            document.body.appendChild(a); a.click(); document.body.removeChild(a);
                        }
                        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
                    }

                    var file = null;
                    try { file = new File([blob], fname, { type: "application/pdf" }); }
                    catch (e) { /* File constructor unsupported */ }

                    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
                        navigator.share({ files: [file], title: fname }).catch(function () {});
                    } else {
                        fallbackOpenOrDownload();
                    }
                    bExport.textContent = origLabel;
                }

                if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable) {
                    buildPdf();
                } else {
                    bExport.textContent = "Loading\u2026";
                    loadScript("https://wildref.us/tools/jspdf.umd.min.js", function () {
                        loadScript("https://wildref.us/tools/jspdf.plugin.autotable.min.js", function () {
                            buildPdf();
                        });
                    });
                }
            });

            bExport.addEventListener("click", function (ev) {
                ev.stopPropagation();
                var isOpen = exportMenu.style.display === "block";
                exportMenu.style.display = isOpen ? "none" : "block";
            });
            document.addEventListener("click", function (ev) {
                if (!exportWrap.contains(ev.target)) exportMenu.style.display = "none";
            });

            var bOk = el("button", S.btnPri); bOk.textContent = "Create Email";
            var bCa = el("button", S.btnDanger); bCa.textContent = "Cancel";

            foot.appendChild(bOk);
            foot.appendChild(exportWrap);
            foot.appendChild(bCa);
            pan.sealFooter(foot);

            bCa.addEventListener("click", p.close);

            bOk.addEventListener("click", function () {
                var f  = fields();
                var co = cartCompany();
                var bodyTxt = buildCartEmailBody(f);
                p.close();
                compose(
                    "smaorders@smalink.com",
                    "Order Request" + (f.company && co.name ? " — " + co.name : ""),
                    bodyTxt
                );
            });
        }

        if (PAGE.isShoppingCart) {
            pageActions.push(
                { label: "🛒  Cart Order Email", fn: cartOrderEmailAction }
            );
        }

        /* ============================================================
           SMALINK.COM ITEM PAGE  —  ETA Request
           New feature: on a smalink.com/p/... item page, send an ETA
           request built the same way as etaPicker(), but using the
           impersonated company (name + account #) from the
           .ImpersonationBar instead of order meta, since these pages
           aren't tied to a specific order.
        ============================================================ */

        /* Item Code from the item detail page's spec list:
           <li class="list-group-item"><b>Item Code:</b> <span ...>023-44119</span></li> */
        function smalinkItemCode() {
            var lis = qsa(".list-group-item");
            for (var idx = 0; idx < lis.length; idx++) {
                var b = lis[idx].querySelector("b");
                if (b && /item code/i.test(txt(b))) {
                    var sp = lis[idx].querySelector("span");
                    if (sp) return txt(sp);
                }
            }
            return "";
        }

        function smalinkEtaPicker(pn) {
            var p   = makePanel("ETA Request — " + pn);
            var pan = p.panel;
            var body = el("div", S.scroll + ";padding:14px");

            function radioRow(labelTxt, val, checked) {
                var wrap = el("div",
                    "display:flex;align-items:center;gap:10px;padding:12px 10px;" +
                    "border:1.5px solid #ddd;border-radius:10px;margin-bottom:8px;" +
                    "cursor:pointer;background:#fafafa");
                var rb = el("input", "width:20px;height:20px;cursor:pointer");
                rb.type = "radio"; rb.name = "smalinkEtaTo"; rb.value = val;
                if (checked) rb.checked = true;
                var lbl = el("span", "font-size:14px;color:#333");
                lbl.textContent = labelTxt;
                wrap.appendChild(rb); wrap.appendChild(lbl);
                wrap.addEventListener("click", function () { rb.checked = true; });
                body.appendChild(wrap);
                return rb;
            }

            var ra = radioRow("availabilityrequest@smalink.com",
                              "availabilityrequest@smalink.com", true);
            var rc = radioRow("smatechs@smalink.com (Tech Help)", "smatechs@smalink.com", false);

            pan.appendChild(body);

            var foot = el("div", S.foot);
            var bOk  = el("button", S.btnPri);    bOk.textContent = "Create Email";
            var bCa  = el("button", S.btnDanger); bCa.textContent = "Cancel";
            foot.appendChild(bOk); foot.appendChild(bCa);
            pan.sealFooter(foot);

            bCa.addEventListener("click", p.close);
            bOk.addEventListener("click", function () {
                var to = ra.checked ? ra.value : rc.value;
                var isTech = rc.checked;
                p.close();
                if (isTech) {
                    compose(
                        "smatechs@smalink.com",
                        "Tech Help For " + pn,
                        "Tech Help Needed for " + pn + "\n\n"
                    );
                } else {
                    var co = cartCompany();
                    var etaBody = "Can we get an updated ETA on " + pn + "?";
                    if (co.name) {
                        etaBody += "\n\nCompany: " + co.name +
                                   (co.acct ? " (" + co.acct + ")" : "");
                    }
                    compose(to, "ETA Needed for " + pn, etaBody);
                }
            });
        }

        if (PAGE.isSmalinkItem) {
            pageActions.push({
                label: "⏱  ETA / Tech Request",
                fn: function () {
                    var pn = smalinkItemCode();
                    if (!pn) pn = prompt("Part Number:", "");
                    if (!pn) return;
                    smalinkEtaPicker(pn);
                }
            });
        }

        /* ── Friendly "wrong page" panel with a tappable link ── */
        function wrongPage(title, reason, instructions, url, linkLabel) {
            var p   = makePanel("⚠️  " + title);
            var pan = p.panel;

            var body = el("div", S.scroll + ";padding:18px 16px");

            var icon = el("div",
                "font-size:42px;text-align:center;margin-bottom:12px");
            icon.textContent = "🗺️";
            body.appendChild(icon);

            var msg = el("div",
                "font-size:14px;color:#333;text-align:center;margin-bottom:10px;" +
                "font-weight:600;line-height:1.4");
            msg.textContent = reason;
            body.appendChild(msg);

            var inst = el("div",
                "font-size:13px;color:#666;text-align:center;margin-bottom:18px;" +
                "line-height:1.5");
            inst.textContent = instructions;
            body.appendChild(inst);

            var goBtn = el("button",
                "display:block;width:100%;min-height:48px;padding:12px;font-size:15px;" +
                "font-weight:700;border:none;border-radius:12px;background:#1a1a2e;" +
                "color:#fff;cursor:pointer;margin-bottom:8px");
            goBtn.textContent = "🔗  " + linkLabel;
            goBtn.addEventListener("click", function () {
                p.close();
                location.href = url;
            });
            body.appendChild(goBtn);

            pan.appendChild(body);

            var foot = el("div", S.foot);
            var bCa  = el("button", S.btnDanger); bCa.textContent = "Cancel";
            bCa.addEventListener("click", p.close);
            foot.appendChild(bCa);
            pan.sealFooter(foot);
        }

        /* ── Load an external script once, then call an optional entry fn ── */
        function loadScript(url, onload) {
            var s = document.createElement("script");
            s.src = url + "?" + Date.now();
            s.onload = function () { if (onload) onload(); };
            s.onerror = function () { alert("Could not load this tool. Check your connection and try again."); };
            document.body.appendChild(s);
        }

        /* 12/9: add SMAlink products / catalogs / specials to the Email Maker library (replaces the old newsletter queue) */
        function emailLibraryHelp() {
            var p = makePanel("📥  Add to Email Library"), pan = p.panel;
            var body = el("div", S.scroll + ";padding:16px 14px;font-size:14px;line-height:1.5;color:#222");
            function step(n, title, text) {
                var r = el("div", "display:flex;gap:10px;margin-bottom:12px");
                var b = el("div", "flex-shrink:0;width:26px;height:26px;border-radius:50%;background:#001e62;color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center");
                b.textContent = n; r.appendChild(b);
                var t = el("div", ""); var h = el("div", "font-weight:700;color:#001e62"); h.textContent = title; t.appendChild(h);
                var d = el("div", "color:#555;font-size:13px"); d.textContent = text; t.appendChild(d); r.appendChild(t);
                body.appendChild(r);
            }
            var intro = el("div", "margin-bottom:14px;color:#444");
            intro.textContent = "Saves SMAlink items into the New Newsletter Creator's library, ready to pick for an email.";
            body.appendChild(intro);
            step("1", "A product", "Open the product's page on SMAlink, then tap Add from this page below.");
            step("2", "Catalogs or specials", "Open the Documents page (or a catalog page) - it finds every PDF on the page.");
            step("3", "Several parts at once", "Tap Add from this page on any SMAlink page and type the part numbers in the box.");
            step("4", "Save", "Check the list it shows, then tap Save to Email library. They show up under Products, Catalogs or Specials.");
            var go = el("button", "display:block;width:100%;min-height:50px;padding:12px;font-size:16px;font-weight:700;border:none;border-radius:12px;background:#001e62;color:#fff;cursor:pointer;margin-top:6px");
            go.textContent = "📥  Add from this page";
            go.addEventListener("click", function () {
                p.close();
                var sc = document.createElement("script"); sc.src = "https://wildref.us/tools/email-capture.js?" + Date.now();
                sc.onerror = function () { alert("Could not load the Email Library tool - check the connection."); };
                document.body.appendChild(sc);
            });
            body.appendChild(go);
            pan.appendChild(body);
            var foot = el("div", S.foot); var bCa = el("button", S.btnDanger); bCa.textContent = "Cancel";
            bCa.addEventListener("click", p.close); foot.appendChild(bCa); pan.sealFooter(foot);
        }
        if (PAGE.isNewsletterProduct) {
            pageActions.push({ label: "📥  Add to Email Library", hot: true, fn: emailLibraryHelp });
        }

        if (PAGE.isLiterature) {
            pageActions.push(
                { label: "📚  Literature Request", fn: literatureRequest }
            );
        }


        if (PAGE.isRemote) {
            pageActions.push(
                { label: "📊  Order Viewer", fn: orderViewer }
            );
            pageActions.push(
                { label: "📦  Remote Order RMA", fn: remoteOrderRma }
            );
        }

        /* ── WC Order / SMA Scan (2026-11-23): load the live script from wildref, so their updates never need a change here ── */
        function loadWildrefTool(file, name) {
            var s = document.createElement("script");
            s.src = "https://wildref.us/" + file + "?_=" + Date.now();
            s.onerror = function () { alert(name + " could not load. Check the connection."); };
            document.body.appendChild(s);
        }
        if (PAGE.isRemote) {
            pageActions.push(
                { label: "▌║▌  WC Order Scanner", fn: function () { loadWildrefTool("wcorder.js", "WC Order Scanner"); } }
            );
        }
        if (/(^|\.)smalink\.com$/i.test(location.hostname)) {
            pageActions.push(
                { label: "▌║▌  SMAlink Scanner", fn: function () { loadWildrefTool("smascan.js", "SMAlink Scanner"); } }
            );
        }

        /* ── Customer / Ship-To details: save to iPhone Contacts ── */
        function saveContactsAction() {
        /* ---------- pure helpers (testable) ---------- */
        function esc(s){
          return String(s==null?"":s).replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");
        }
        function clean(s){return String(s==null?"":s).replace(/\s+/g," ").trim();}
        /* 12/9: same tidy rules as wildref.us/gcontacts - ALL CAPS / all-lowercase text to proper case (codes like
           SMA, LLC, CO-OP, state codes and single letters stay), phones 205-555-1234 (+1 dropped, " x205" kept),
           emails lowercase, standard Web Connect link + Google / Apple map links */
        var KEEP_UP={SMA:1,LLC:1,LLP:1,PLLC:1,PC:1,USA:1,US:1,AL:1,MS:1,TN:1,GA:1,FL:1,LA:1,AR:1,KY:1,TX:1,MO:1,NC:1,SC:1,OK:1,
          II:1,III:1,IV:1,JR:1,SR:1,TFC:1,CCA:1,MSU:1,AAL:1,DBA:1,ATV:1,UTV:1,"CO-OP":1,COOP:1,FFA:1,USDA:1,NAPA:1,TSC:1,IH:1,JD:1,UPS:1,UAP:1,CNH:1,AGCO:1,ATI:1,
          PO:1,NE:1,NW:1,SE:1,SW:1};
        var SMALLW={of:1,and:1,the:1,"for":1,at:1,"in":1,on:1,or:1,a:1,an:1,to:1,by:1,de:1};
        function tcWord(w,first){
          var U=w.toUpperCase(),K=U.replace(/[.,]/g,"");
          if(KEEP_UP[K]||K.length===1)return U;
          if(/\d/.test(w))return /^\d+(st|nd|rd|th)$/i.test(w)?w.toLowerCase():U;
          if(!/[AEIOUY]/i.test(w))return U;
          var l=w.toLowerCase();
          if(!first&&SMALLW[l])return l;
          var t=l.charAt(0).toUpperCase()+l.slice(1);
          return t.replace(/^Mc([a-z])/,function(m,c){return "Mc"+c.toUpperCase();}).replace(/^O'([a-z])/,function(m,c){return "O'"+c.toUpperCase();});
        }
        function properCase(s){
          var v=clean(s);
          if(!/[a-z]/i.test(v)||v.indexOf("@")>-1)return v;
          if(v!==v.toUpperCase()&&v!==v.toLowerCase())return v;
          var i=0;
          function one(w,first){
            return w.indexOf("'")>-1&&!/^o'/i.test(w)?w.split("'").map(function(x,k){return k?x.toLowerCase():tcWord(x,first);}).join("'"):tcWord(w,first);
          }
          return v.replace(/[A-Za-z0-9'.-]+/g,function(w){
            var first=i++===0;
            if(KEEP_UP[w.toUpperCase().replace(/[.,]/g,"")])return w.toUpperCase();
            return w.split("-").map(function(x,k){return x?one(x,first&&!k):x;}).join("-");
          });
        }
        function fixPhone(v){
          var s=clean(v),m=/^(.*?)\s*(?:x|ext\.?|extension)\s*(\d+)$/i.exec(s),main=m?m[1]:s,ext=m?m[2]:"";
          var d=main.replace(/\D/g,"");
          if(d.length===11&&d.charAt(0)==="1")d=d.slice(1);
          if(d.length!==10)return s;
          return d.slice(0,3)+"-"+d.slice(3,6)+"-"+d.slice(6)+(ext?" x"+ext:"");
        }
        function tidyAddr(a){
          if(!a)return a;
          return {street:properCase(a.street),city:properCase(a.city),state:clean(a.state).toUpperCase(),zip:clean(a.zip),country:a.country};
        }

        function buildVcard(d){
          var L=[];
          L.push("BEGIN:VCARD");
          L.push("VERSION:3.0");
          L.push("N:;;;;");
          L.push("FN:"+esc(d.company));
          L.push("ORG:"+esc(d.org||d.company));
          L.push("X-ABShowAs:COMPANY");
          if(d.phone)L.push("TEL;TYPE=WORK,VOICE:"+esc(d.phone));
          if(d.fax)L.push("TEL;TYPE=WORK,FAX:"+esc(d.fax));
          if(d.email)L.push("EMAIL;TYPE=INTERNET,WORK:"+esc(d.email));
          function adr(type,a){
            if(!a||!(a.street||a.city||a.state||a.zip))return;
            L.push("ADR;TYPE="+type+":;;"+esc(a.street)+";"+esc(a.city)+";"+esc(a.state)+";"+esc(a.zip)+";"+esc(a.country||"US"));
          }
          adr("WORK",d.phys);
          var same=d.phys&&d.mail&&
            clean(d.phys.street).toUpperCase()===clean(d.mail.street).toUpperCase()&&
            clean(d.phys.city).toUpperCase()===clean(d.mail.city).toUpperCase()&&
            clean(d.phys.zip).slice(0,5)===clean(d.mail.zip).slice(0,5);
          if(!same)adr("POSTAL",d.mail);
          var n=1;
          /* the contact layout (12/9): Web Connect link as Home Page, then Google Map and Apple Map */
          if(d.pageUrl){
            L.push("item"+n+".URL:"+d.pageUrl);
            L.push("item"+n+".X-ABLabel:_$!<HomePage>!$_");
            n++;
          }
          var ma=d.phys&&[d.phys.street,d.phys.city,d.phys.state,d.phys.zip].filter(Boolean).join(", ");
          if(ma){
            L.push("item"+n+".URL:https://www.google.com/maps?z=11&t=k&q="+encodeURIComponent(ma));
            L.push("item"+n+".X-ABLabel:Map");
            n++;
            L.push("item"+n+".URL:https://maps.apple.com/?z=19&q="+encodeURIComponent(ma)+"&t=h");
            L.push("item"+n+".X-ABLabel:Apple Map");
            n++;
          }
          if(d.website){
            L.push("item"+n+".URL:"+d.website);
            L.push("item"+n+".X-ABLabel:Company Website");
            n++;
          }
          var acct=d.shipId||d.custId;
          if(acct)L.push("NOTE:"+esc("Account # "+acct));
          L.push("CATEGORIES:Customers");
          L.push("END:VCARD");
          return L.join("\r\n")+"\r\n";
        }

        /* Read "Label: value" rows from an address pane (used on Ship-To pages, where
           field ids are not known). pairs = [{label:"city", value:"SHANNON"}, ...] */
        function pickPair(pairs,re,avoidRe){
          var i,p;
          for(i=0;i<pairs.length;i++){p=pairs[i];if(re.test(p.label)&&/phys|ship/.test(p.label)&&p.value)return p.value;}
          for(i=0;i<pairs.length;i++){p=pairs[i];if(re.test(p.label)&&!(avoidRe&&avoidRe.test(p.label))&&p.value)return p.value;}
          for(i=0;i<pairs.length;i++){p=pairs[i];if(re.test(p.label)&&p.value)return p.value;}
          return "";
        }
        function addrFromPairs(pairs){
          var avoid=/mail|bill/;
          return {
            phys:{
              street:clean(pickPair(pairs,/address\s*1|^address$|street/,avoid)+" "+pickPair(pairs,/address\s*2/,avoid)),
              city:pickPair(pairs,/city/,avoid),state:pickPair(pairs,/state|province/,avoid),
              zip:pickPair(pairs,/postal|zip/,avoid),country:pickPair(pairs,/country/,avoid)
            },
            phone:pickPair(pairs,/phone/,/fax|watts|cell/),
            fax:pickPair(pairs,/fax/),
            email:pickPair(pairs,/e-?mail/),
            website:pickPair(pairs,/website|url|web address/)
          };
        }


        try{
        var old=document.getElementById("__contactvcf_menu__");
        if(old){old.parentNode.removeChild(old);return;}

        var isShip=/shiptodetails\.aspx/i.test(location.pathname)&&!!document.getElementById("ctl00_cp1_stp1_lblShipToName");
        var isCust=/customerdetails\.aspx/i.test(location.pathname)&&!!document.getElementById("ctl00_cp1_cp1_lblCustomerName");
        if(!isShip&&!isCust){
          alert("Open a Customer Details or Ship-To Details page first.");
          return;
        }

        var P="ctl00_cp1_";
        function byId(id){return document.getElementById(P+id);}
        function txt(id){var e=document.getElementById(id);return e?clean(e.textContent):"";}
        function val(name){
          var e=byId("lbl"+name)||byId("txt"+name);
          if(!e)return "";
          var v=(e.tagName==="INPUT"||e.tagName==="TEXTAREA")?e.value:e.textContent;
          return clean(v);
        }
        /* label/value pairs inside the address tab pane */
        function panePairs(){
          var pane=document.getElementById("address"),out=[];
          if(!pane)return out;
          var rows=pane.querySelectorAll(".form-inline,.control-group,tr");
          for(var i=0;i<rows.length;i++){
            var r=rows[i],spans=[].slice.call(r.children).filter(function(c){return /^(SPAN|LABEL|TD|DIV)$/.test(c.tagName);});
            if(spans.length<2){
              var inner=r.querySelectorAll("span");
              spans=[].slice.call(inner);
            }
            if(spans.length<2)continue;
            var label=clean(spans[0].textContent).replace(/:$/,"").toLowerCase();
            var last=spans[spans.length-1],inp=last.querySelector&&last.querySelector("input,textarea");
            var value=clean(inp?inp.value:last.textContent);
            if(label&&label.length<40)out.push({label:label,value:value});
          }
          return out;
        }
        function addrReady(){
          if(isCust)return !!(byId("lblPhysAddress1")||byId("txtPhysAddress1")||byId("lblMailAddress1")||byId("txtMailAddress1"));
          return panePairs().some(function(p){return /city|address|zip|postal/.test(p.label);});
        }
        function snapshot(){
          if(isCust){
            return ["Phys","Mail"].map(function(k){
              return ["Address1","City","State","PostalCode"].map(function(f){return val(k+f);}).join("|");
            }).join("||")+"||"+val("CentralPhoneNumber")+"|"+val("CompanyEmailAddress");
          }
          return JSON.stringify(panePairs());
        }

        /* ---------- overlay ---------- */
        var ov=document.createElement("div");
        ov.id="__contactvcf_menu__";
        ov.style.cssText="position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;"+
          "padding:12px;box-sizing:border-box;background:rgba(0,0,0,.48);font-family:-apple-system,Helvetica,Arial,sans-serif";
        var panel=document.createElement("div");
        panel.style.cssText="width:100%;max-width:420px;max-height:90vh;display:flex;flex-direction:column;background:#fff;"+
          "border:2px solid #1b3a5c;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35)";
        var hdr=document.createElement("div");
        hdr.style.cssText="background:#1b3a5c;color:#fff;padding:12px 14px;font-size:16px;font-weight:800";
        hdr.textContent="\uD83D\uDCC7  Save to Contacts"+(isShip?" (Ship To)":"");
        var body=document.createElement("div");
        body.style.cssText="overflow-y:auto;padding:12px 14px;font-size:14px;color:#222;flex:1";
        var foot=document.createElement("div");
        foot.style.cssText="display:flex;gap:8px;padding:8px 10px;border-top:1px solid #e0e0e0;background:#fafafa";
        function btn(t,bg){
          var b=document.createElement("button");
          b.textContent=t;
          b.style.cssText="flex:1;min-height:44px;padding:10px 12px;font-size:14px;font-weight:700;border:none;border-radius:10px;"+
            "background:"+bg+";color:#fff;cursor:pointer";
          return b;
        }
        var bClose=btn("\u2715  Close","#c0392b");
        var bAdd=btn("\uD83D\uDCE5  Add to Contacts","#1e8449");
        bAdd.disabled=true;bAdd.style.opacity=".4";
        foot.appendChild(bClose);foot.appendChild(bAdd);
        panel.appendChild(hdr);panel.appendChild(body);panel.appendChild(foot);
        ov.appendChild(panel);document.body.appendChild(ov);
        bClose.addEventListener("click",function(){ov.parentNode.removeChild(ov);});
        ov.addEventListener("click",function(e){if(e.target===ov)ov.parentNode.removeChild(ov);});

        function status(msg){body.innerHTML="";var s=document.createElement("div");s.style.cssText="text-align:center;color:#888;padding:24px 0";s.textContent=msg;body.appendChild(s);}

        /* ---------- load address tab if needed, then read ---------- */
        status("Loading address details\u2026");
        if(!addrReady()){
          var a=document.querySelector('a[href="#address"]');
          if(a)a.click();
        }
        var tries=0,last="",stable=0;
        var timer=setInterval(function(){
          tries++;
          if(addrReady()){
            var s=snapshot();
            if(s===last)stable++;else{stable=0;last=s;}
            if(stable>=2){clearInterval(timer);finish();return;}
          }
          if(tries>40){clearInterval(timer);finish();}
        },300);

        function collect(){
          var u=new URL(location.href);u.hash="";
          var data;
          if(isCust){
            var idm=/customerid=(\d+)/i.exec(location.search);
            data={
              company:txt("ctl00_cp1_cp1_lblCustomerName"),
              custId:idm?idm[1]:"",
              rep:txt("ctl00_cp1_lblCustomerSalesRep"),
              phone:val("CentralPhoneNumber")||txt("ctl00_cp1_lblHdrPhone"),
              fax:val("CentralFaxNumber"),
              email:val("CompanyEmailAddress"),
              website:val("CompanyUrl"),
              phys:{street:clean(val("PhysAddress1")+" "+val("PhysAddress2")),city:val("PhysCity"),state:val("PhysState"),zip:val("PhysPostalCode"),country:val("PhysCountry")},
              mail:{street:clean(val("MailAddress1")+" "+val("MailAddress2")),city:val("MailCity"),state:val("MailState"),zip:val("MailPostalCode"),country:val("MailCountry")}
            };
          }else{
            var sm=/shiptoid=(\d+)/i.exec(location.search);
            var par=txt("ctl00_cp1_lnkCustomerName").replace(/\s*\(Customer\)\s*$/i,"");
            var pm=/^(\d+)\s*-\s*(.*)$/.exec(par);
            var shipName=txt("ctl00_cp1_stp1_lblShipToName");
            var ap=addrFromPairs(panePairs());
            data={
              company:shipName+" (Ship To)",
              org:shipName,
              shipId:sm?sm[1]:"",
              parent:par,
              custId:pm?pm[1]:"",
              phone:ap.phone||txt("ctl00_cp1_lblHdrPhone"),
              fax:ap.fax,email:ap.email,website:ap.website,
              phys:ap.phys,mail:null
            };
          }
          /* 12/9: the standard Web Connect link for the account (company 100), tidy names, phones, emails, address */
          var acctN=data.shipId||data.custId;
          data.pageUrl=acctN?"https://wc.smalink.net/common/customers/ShipToDetails.aspx?ShipToId="+acctN+"&companyid=100":u.href;
          if(isShip){data.company=properCase(data.org);data.org=data.company;}
          else data.company=properCase(data.company);
          data.phone=fixPhone(data.phone);data.fax=fixPhone(data.fax);
          data.email=clean(data.email).toLowerCase();
          data.phys=tidyAddr(data.phys);data.mail=tidyAddr(data.mail);
          if(/^https?:\/\/$/i.test(data.website))data.website="";
          if(data.website&&!/^https?:\/\//i.test(data.website))data.website="http://"+data.website;
          return data;
        }

        function finish(){
          var data=collect();
          body.innerHTML="";
          function row(k,v){
            if(!v)return;
            var r=document.createElement("div");r.style.cssText="margin:0 0 8px";
            var kk=document.createElement("div");kk.style.cssText="font-size:11px;font-weight:700;color:#7f97b3;text-transform:uppercase";kk.textContent=k;
            var vv=document.createElement("div");vv.style.cssText="word-break:break-word;white-space:pre-line";vv.textContent=v;
            r.appendChild(kk);r.appendChild(vv);body.appendChild(r);
          }
          function fmt(a){
            if(!a)return "";
            var csz=clean([a.city,a.state].filter(Boolean).join(", ")+" "+a.zip);
            return [a.street,csz].filter(Boolean).join("\n");
          }
          row("Name",data.company);
          row("Phone",data.phone);row("Fax",data.fax);row("Email",data.email);
          var pa=fmt(data.phys),ma=fmt(data.mail);
          row("Physical address",pa);
          if(ma&&ma.replace(/\s+/g,"").toUpperCase()!==pa.replace(/\s+/g,"").toUpperCase())row("Mailing address",ma);
          row("Website",data.website);
          row("Web Connect link",data.pageUrl);
          row("Also added","Google Map and Apple Map links, \"Account #\" in notes");
          if(isShip){row("Ship To #",data.shipId);row("Customer",data.parent);}
          else row("SMA account",data.custId+(data.rep?"  \u2022  Rep: "+data.rep:""));
          if(!pa&&!ma){
            var w=document.createElement("div");w.style.cssText="color:#c0392b;font-weight:700;margin-top:6px";
            w.textContent="Address block didn't load \u2014 open the address tab, then run this again.";
            body.appendChild(w);
          }

          var vcf=buildVcard(data);
          var fname=(data.company.replace(/[^A-Za-z0-9 _-]/g,"").replace(/\s+/g,"_")||"customer")+".vcf";
          bAdd.disabled=false;bAdd.style.opacity="1";
          function b64url(str){
            return btoa(unescape(encodeURIComponent(str))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
          }
          function shareFile(){
            var blob=new Blob([vcf],{type:"text/vcard"});
            var file=null;
            try{file=new File([blob],fname,{type:"text/vcard"});}catch(e){}
            function fallback(){
              var url=URL.createObjectURL(blob);
              var a=document.createElement("a");
              a.href=url;a.download=fname;document.body.appendChild(a);a.click();
              setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(url);},2000);
            }
            if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
              navigator.share({files:[file]}).catch(function(e){if(!e||e.name!=="AbortError")fallback();});
            }else{fallback();}
          }
          /* Main path: Pi serves the vCard so Safari shows the iPhone "Add Contact" card */
          bAdd.addEventListener("click",function(){
            location.href="https://wildref.us/vcard?f="+encodeURIComponent(fname)+"&d="+b64url(vcf);
          });
          var alt=document.createElement("div");
          alt.style.cssText="margin-top:10px;text-align:center;font-size:12px;color:#1b3a5c;text-decoration:underline;cursor:pointer;padding:8px";
          alt.textContent="Didn't open? Share as a file instead";
          alt.addEventListener("click",shareFile);
          body.appendChild(alt);
        }
        }catch(e){alert("Contact export error: "+e.message);}
        }

        (function () {
            var cu = location.href.toLowerCase();
            if (cu.indexOf("wc.smalink") === -1) return;
            if (cu.indexOf("customerdetails.aspx") > -1 || cu.indexOf("shiptodetails.aspx") > -1) {
                pageActions.push(
                    { label: "📇  Save to Contacts", fn: saveContactsAction }
                );
            }
        })();


        /* ============================================================
           QUICK LINKS  — navigate to key pages
        ============================================================ */
        var quickLinks = [];

        quickLinks = quickLinks.concat([
            { split: [
                { label: "🌐  Web Connect", fn: function () { window.open("https://wc.smalink.net", "_blank"); } },
                { label: "🛒  SMAlink.com", fn: function () { window.open("https://www.smalink.com", "_blank"); } }
            ] },
            {
                label: "📅  Daily Activity",
                fn: function () {
                    location.href = "https://wc.smalink.net/common/dailyactivity/dailyactivity.aspx";
                }
            },
            {
                label: "📊  Month Sales",
                fn: function () {
                    location.href = "https://wc.smalink.net/common/invoices/invoicehistory.aspx";
                }
            },
            {
                label: "✏️  New Order Form",
                fn: function () {
                    location.href = "https://wc.smalink.net/common/remoteorders/remoteorderform.aspx";
                }
            },
            {
                label: "📂  Remote Orders List",
                fn: function () {
                    location.href = "https://wc.smalink.net/common/remoteorders/manageremoteorders.aspx";
                }
            },
            { label: "📰  New Newsletter Creator", hot: true, fn: function () { window.open("https://wildref.us/email-manager.html", "_blank"); } },
            { label: "▌║▌  Order Scanner", sub: [
                    {
                        label: "▌║▌  Offline Order Scanner",
                        fn: function () {
                            // the key signs this phone in to the scanner for 30 days (scanner only)
                            window.open("https://wildref.us/orders/scan", "_blank");
                        }
                    },
                    { label: "▌║▌  SMAlink.com Cart Scanner", fn: function () { loadWildrefTool("smascan.js", "SMAlink Scanner"); } },
                    { label: "▌║▌  Web Connect Order Scanner", fn: function () { loadWildrefTool("wcorder.js", "WC Order Scanner"); } }
            ] },
            {
                label: "📈  Whitecup Reporting",
                fn: function () {
                    window.open("https://sma.whitecupgo.com/mitsbi/landingPageRedirect.flow", "_blank");
                }
            },
            {
                label: "📁  Sales Info Documents",
                fn: function () {
                    window.open("https://smalink.sharepoint.com/:f:/s/sma-salesinfo/EmwuFMrn4QBBk8aVmfEQINgBLQrdHKs-DSTp1kOkDwi5dA?e=d0E3c2&xsdata=MDV8MDJ8cGF1bC5hZ2VydG9uQHNtYWxpbmsuY29tfDI0NjMyMTY4ZDM3YjQyZDIyN2FhYzA4ZGUwMGY0NWZmMXxiMmY3NTZkYjBjNzQ0ODY1ODdjODU1OTliYjM2NmU0NXwxfDB8NjM4OTQ5MjQ2NzMzNzk5MDczfFVua25vd258VFdGcGJHWnNiM2Q4ZXlKRmJYQjBlVTFoY0draU9uUnlkV1VzSWxZaU9pSXdMakF1TURBd01DSXNJbEFpT2lKWGFXNHpNaUlzSWtGT0lqb2lUV0ZwYkNJc0lsZFVJam95ZlE9PXwwfHx8&sdata=T0o5TUFmcmdwbWRqS3ZKdzZHZldkQVk1QWYvbUxIcitkdFF1Q0lTZmlQdz0%3d", "_blank");
                }
            },
            {
                label: "🔀  Wildref Cross Reference",
                fn: function () {
                    window.open("https://wildref.us", "_blank");
                }
            },
            {
                label: "📰  SMA Newsletter Library",
                fn: function () {
                    window.open("https://us2.campaign-archive.com/home/?u=09ee027cade0749c3df3c59a0&id=eb112731a7", "_blank");
                }
            },
            {
                label: "📊  SMA Reportal",
                fn: function () {
                    var p = makePanel("SMA Reportal Login");
                    var pan = p.panel;

                    var body = el("div", S.scroll + ";padding:16px 14px");

                    var icon = el("div", "font-size:40px;text-align:center;margin-bottom:12px");
                    icon.textContent = "🔐";

                    var intro = el("div",
                        "font-size:13px;color:#555;margin-bottom:16px;text-align:center;line-height:1.5");
                    intro.textContent = "Reportal uses your normal SMA Microsoft credentials — with one difference:";

                    var card = el("div",
                        "background:#f0f4ff;border:1.5px solid #c5d0f0;border-radius:12px;" +
                        "padding:14px 16px;margin-bottom:10px");

                    var row1 = el("div", "margin-bottom:10px");
                    var l1 = el("div", "font-size:11px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px");
                    l1.textContent = "Username";
                    var v1 = el("div", "font-size:14px;color:#1a1a2e;font-weight:600");
                    v1.innerHTML = "Your email <b>without</b> @smalink.com<br>" +
                        "<span style='font-size:12px;color:#555;'>e.g. <code style='background:#e8ecff;padding:1px 5px;border-radius:4px;'>jsmith</code> " +
                        "not <code style='background:#ffe8e8;padding:1px 5px;border-radius:4px;text-decoration:line-through;'>jsmith@smalink.com</code></span>";
                    row1.appendChild(l1); row1.appendChild(v1);

                    var divider = el("div", "border-top:1px solid #d0d8f0;margin:10px 0");

                    var row2 = el("div");
                    var l2 = el("div", "font-size:11px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px");
                    l2.textContent = "Password";
                    var v2 = el("div", "font-size:14px;color:#1a1a2e;font-weight:600");
                    v2.textContent = "Your normal SMA password";
                    row2.appendChild(l2); row2.appendChild(v2);

                    card.appendChild(row1); card.appendChild(divider); card.appendChild(row2);
                    body.appendChild(icon); body.appendChild(intro); body.appendChild(card);
                    pan.appendChild(body);

                    var foot = el("div",
                        "padding:10px;border-top:1px solid #e0e0e0;background:#fafafa;" +
                        "flex-shrink:0;display:flex;gap:8px");
                    var bGo = el("button", S.btnPri); bGo.textContent = "Got it — Open Reportal";
                    var bCa = el("button", S.btnDanger); bCa.textContent = "Cancel";
                    [bGo, bCa].forEach(function (b) { foot.appendChild(b); });
                    pan.sealFooter(foot);

                    bGo.addEventListener("click", function () {
                        p.close();
                        window.open("https://reportal.smalink.net/reports.aspx", "_blank");
                    });
                    bCa.addEventListener("click", p.close);
                }
            },
            {
                label: "🏪  Competitors Dealer List",
                fn: function () {
                    alert("This link is not in the backup copy of SMA Actions. Try again when wildref.us is back.");
                }
            },
            {
                label: "💼  WP-CRM",
                fn: function () {
                    window.open("https://crm.smalink.net/", "_blank");
                }
            },
            { label: "💰  Money Related", sub: [
                    {
                        label: "💵  401k Funds",
                        fn: function () {
                            window.open("https://wildref.us/funds.html", "_blank");
                        }
                    },
                    {
                        label: "🏦  Benefits For You",
                        fn: function () {
                            window.open("https://www.benefitsforyou.com/Landing", "_blank");
                        }
                    },
                    {
                        label: "💳  iSolved Payroll",
                        fn: function () {
                            window.open("https://www.myisolved.com/UserLogin.aspx", "_blank");
                        }
                    },
                    {
                        label: "🧾  Expense Report Creator",
                        fn: function () {
                            window.open("https://wildref.us/tools/expense-report.html", "_blank");
                        }
                    }
            ] },
            {
                label: "🖨️  SMA Label Printer",
                fn: function () {
                    window.open("https://wildref.us/tools/items/label-printer.html", "_blank");
                }
            }
        ]);

        /* ============================================================
           MAIN MENU  — grouped, mobile-first
        ============================================================ */

        /* remove any existing menu */
        var existing = document.getElementById("__smalink_menu__");
        if (existing) { existing.parentNode.removeChild(existing); return; }

        /*
         *  Menu layout: fixed overlay approach so Cancel is always visible.
         *  The outer wrapper is a full-screen flex column; the inner card
         *  sits in the middle and scrolls internally, leaving Cancel pinned
         *  at the bottom — clear of Safari's bottom bar.
         */
        var menuOv = el("div",
            "position:fixed;inset:0;z-index:999999;display:flex;flex-direction:column;" +
            "align-items:center;justify-content:flex-start;" +
            "padding:env(safe-area-inset-top,20px) 0 0 0;" +
            "background:rgba(0,0,0,.45)");
        menuOv.id = "__smalink_menu__";

        /* card — flex column, fills available height up to a max */
        var menu = el("div",
            "display:flex;flex-direction:column;" +
            "width:92%;max-width:400px;" +
            "max-height:calc(100vh - env(safe-area-inset-top,20px) - env(safe-area-inset-bottom,20px) - 16px);" +
            "background:#fff;border:2px solid #1a1a2e;border-radius:16px;" +
            "box-shadow:0 10px 40px rgba(0,0,0,.35);overflow:hidden");

        /* ============================================================
           HELP  — loaded on demand when the ? button is tapped.
        ============================================================ */
        function showHelp() {
            if (window.smalinkHelp) {
                /* already loaded this session — just show it */
                window.smalinkHelp(makePanel, el, S, CFG);
                return;
            }
            /* show a loading indicator while fetching */
            var lp = makePanel("📖  Loading Help...");
            var lbody = el("div",
                S.scroll + ";padding:40px;text-align:center;font-size:14px;color:#666");
            lbody.textContent = "Loading help content…";
            lp.panel.appendChild(lbody);

            var s = document.createElement("script");
            s.src = "https://wildref.us/tools/smalink-help.js?" + Date.now();
            s.onload = function () {
                lp.close();
                if (window.smalinkHelp) {
                    window.smalinkHelp(makePanel, el, S, CFG);
                } else {
                    alert("Help loaded but could not start.");
                }
            };
            s.onerror = function () {
                lp.close();
                alert("Could not load help.\nCheck your connection and try again.");
            };
            document.body.appendChild(s);
        }

        /* ============================================================
           MAIN MENU HEADER  — LINK logo | title | ? help button
        ============================================================ */
        var mHdr = el("div",
            "background:#1a1a2e;color:#fff;padding:12px 14px;flex-shrink:0;" +
            "display:flex;align-items:center;justify-content:space-between;gap:6px");

        /* spacer (same width as the help button) keeps the title centred */
        var mLink = el("span", "flex:0 0 auto;width:30px;height:30px");

        /* ── Title (centre) ── */
        var mTitle = el("span",
            "font-size:15px;font-weight:800;letter-spacing:.5px;flex:1;text-align:center");
        mTitle.textContent = "SMA Link Actions  v" + CFG.version;

        /* ── Help ? button (right) ── */
        var mHelp = el("button",
            "flex:0 0 auto;width:30px;height:30px;border-radius:50%;" +
            "border:2px solid rgba(255,255,255,.5);" +
            "background:transparent;color:#fff;font-size:15px;font-weight:800;" +
            "cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1");
        mHelp.textContent = "?";
        mHelp.addEventListener("click", function (e) {
            e.stopPropagation();
            menuOv.parentNode.removeChild(menuOv);
            showHelp();
        });

        mHdr.appendChild(mLink);
        mHdr.appendChild(mTitle);
        mHdr.appendChild(mHelp);
        menu.appendChild(mHdr);

        /* scrollable body — grows to fill, shrinks when needed */
        var mBody = el("div",
            "overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1;padding:10px 10px 4px");

        var BARS = '<svg viewBox="0 0 24 16" width="22" height="15" style="vertical-align:-2px;margin-right:8px;flex:none" aria-hidden="true"><g fill="#1a1a2e"><rect x="0" width="2" height="16"/><rect x="3" width="1" height="16"/><rect x="5" width="2" height="16"/><rect x="8" width="1" height="16"/><rect x="10" width="3" height="16"/><rect x="14" width="1" height="16"/><rect x="16" width="2" height="16"/><rect x="19" width="1" height="16"/><rect x="21" width="3" height="16"/></g></svg>';
        function addSection(label, actionList) {
            if (!actionList.length) return;

            if (label) {
                var sep = el("div", S.sep);
                sep.textContent = label;
                mBody.appendChild(sep);
            }

            actionList.forEach(function (act) {
                if (act.search) { mBody.appendChild(searchBox(act.search)); return; }
                if (act.split) {
                    var row = el("div", "display:flex;gap:8px");
                    act.split.forEach(function (a) { var bb = menuBtn(a); bb.style.flex = "1 1 0"; bb.style.minWidth = "0"; bb.style.textAlign = "center"; bb.style.padding = "10px 6px"; row.appendChild(bb); });
                    mBody.appendChild(row); return;
                }
                if (act.sub) { mBody.appendChild(subMenu(act)); return; }
                mBody.appendChild(menuBtn(act));
            });
        }

        /* one menu button (barcode icon for ▌║▌ labels) */
        function menuBtn(act, inner) {
                var b = el("button",
                    "display:block;width:100%;min-height:44px;margin:4px 0;" +
                    "padding:10px 12px;font-size:14px;font-weight:600;text-align:left;" +
                    "border:1.5px solid #dde;border-radius:10px;background:#f8f8fc;" +
                    "cursor:pointer;transition:background .12s;box-sizing:border-box");
                if (act.label.indexOf("▌║▌") === 0) {
                    b.innerHTML = BARS;
                    b.appendChild(document.createTextNode(act.label.replace(/^\S+\s*/, "")));
                } else {
                    b.textContent = act.label;
                }
                if (act.hot) {   // 12/9 new item: yellow with a red NEW tag
                    b.style.background = b.__bg = "#fff4c2"; b.style.borderColor = "#f0b400"; b.style.color = "#001e62";
                    var nw = el("span", "float:right;margin-left:8px;background:#d7262e;color:#fff;font-size:11px;font-weight:800;letter-spacing:.5px;padding:2px 7px;border-radius:999px;line-height:16px");
                    nw.textContent = "NEW"; b.appendChild(nw);
                }
                if (act.fn) b.addEventListener("click", function () {
                    menuOv.parentNode.removeChild(menuOv);
                    act.fn();
                });
                b.addEventListener("touchstart", function () { b.style.background = "#e8e8f8"; }, { passive: true });
                b.addEventListener("touchend", function () { b.style.background = b.__bg || "#f8f8fc"; }, { passive: true });
                return b;
        }

        /* a button that opens its own short list under it (tap again closes) */
        function subMenu(act) {
            var wrap = el("div", "");
            var b = menuBtn({ label: act.label });
            b.style.display = "flex"; b.style.alignItems = "center";
            var arrow = el("span", "margin-left:auto;font-size:13px;color:#667;transition:transform .15s");
            arrow.textContent = "▶";
            b.appendChild(arrow);
            var box = el("div", "display:none;margin:-2px 0 6px 14px;padding-left:8px;border-left:3px solid #c5cbe8");
            act.sub.forEach(function (a) { var sb = menuBtn(a); sb.style.minHeight = "40px"; sb.style.background = sb.__bg = "#fff"; box.appendChild(sb); });
            b.addEventListener("click", function () {
                var open = box.style.display === "none";
                box.style.display = open ? "block" : "none";
                arrow.style.transform = open ? "rotate(90deg)" : "";
                b.style.background = b.__bg = open ? "#eef0fa" : "#f8f8fc";
                if (open && box.scrollIntoView) setTimeout(function () { box.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 30);
            });
            wrap.appendChild(b); wrap.appendChild(box);
            return wrap;
        }

        /* one search box + Part # / Customer / Order # / Invoice # buttons */
        function searchBox(list) {
            var box = el("div", "margin:4px 0 6px;padding:8px;border:1.5px solid #dde;border-radius:10px;background:#f8f8fc");
            var inp = el("input", "display:block;width:100%;box-sizing:border-box;height:42px;padding:0 12px;" +
                "font-size:16px;border:1.5px solid #b8bfd8;border-radius:8px;background:#fff;color:#1a1a2e;outline:none");
            inp.type = "search"; inp.enterKeyHint = "search";
            inp.setAttribute("autocapitalize", "characters"); inp.setAttribute("autocorrect", "off"); inp.spellcheck = false;
            inp.placeholder = "Part #, customer, order #, invoice #";
            var sel = (window.getSelection ? window.getSelection().toString() : "").trim();
            if (sel && sel.length < 60) inp.value = sel;
            var row = el("div", "display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px");
            var names = ["🔍 Part #", "👤 Customer", "📦 Order #", "🧾 Invoice #"];
            function go(i) {
                var q = inp.value.trim();
                // empty box (e.g. a blank tab where the box can't be typed in): the button asks with a popup
                menuOv.parentNode.removeChild(menuOv);
                list[i].fn(q);
            }
            names.forEach(function (n, i) {
                if (!list[i]) return;
                var b = el("button", "min-height:44px;padding:4px 2px;font-size:12px;font-weight:700;line-height:1.2;" +
                    "border:1.5px solid #c5cbe8;border-radius:8px;background:#fff;color:#1a1a2e;cursor:pointer;" +
                    "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px");
                var ic = el("span", "font-size:17px"); ic.textContent = n.split(" ")[0];
                var tx = el("span", ""); tx.textContent = n.replace(/^\S+\s/, "");
                b.appendChild(ic); b.appendChild(tx);
                b.addEventListener("click", function () { go(i); });
                row.appendChild(b);
            });
            inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(0); } });
            inp.addEventListener("input", function () { inp.style.borderColor = "#b8bfd8"; });
            box.appendChild(inp); box.appendChild(row);
            return box;
        }

        if (pageActions.length) {
            addSection("This Page", pageActions);
        }
        addSection(pageActions.length ? "Search & Navigate" : null, globalActions);
        addSection("Quick Links", quickLinks);

        menu.appendChild(mBody);

        /* Cancel — pinned at bottom of card, never scrolls away */
        var mFoot = el("div",
            "flex-shrink:0;padding:8px 10px;border-top:1px solid #e0e0e0;background:#fafafa");
        var bCancel = el("button",
            "display:block;width:100%;min-height:44px;padding:10px 12px;" +
            "font-size:14px;font-weight:700;text-align:center;box-sizing:border-box;" +
            "border:none;border-radius:10px;background:#e74c3c;color:#fff;cursor:pointer");
        bCancel.textContent = "✕  Cancel";
        bCancel.addEventListener("click", function () {
            menuOv.parentNode.removeChild(menuOv);
        });
        mFoot.appendChild(bCancel);
        menu.appendChild(mFoot);

        menuOv.appendChild(menu);
        document.body.appendChild(menuOv);

        /* Tap outside card to close */
        menuOv.addEventListener("click", function (e) {
            if (e.target === menuOv) menuOv.parentNode.removeChild(menuOv);
        });

    } catch (e) {
        alert("SMA Actions error: " + e.message);
    }
};

/* Auto-run when loaded via bookmarklet */
window.smalinkActions();