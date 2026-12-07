# Hot fix copilot Sigma: bản v2 sau khi operator trả lời (2026-12-07)

Thay cho bản v1 cùng tên. Các quyết định mới của operator, truyền qua colleague:

1. "Lỏ" nghĩa là chưa thông minh. Học lại cách Minara trả lời. Người dùng đích là trader lâu năm.
2. Copilot phải phủ toàn bộ asset của hệ thống (khoảng 50 cặp), không phải 4. Bộ 4 coin chỉ là mock ban đầu.
3. Giữ cách gọi "arbitrage" (hoặc cash-and-carry): neutral carry, delta-neutral carry, funding arbitrage coi là cùng loại. Không cần sửa thuật ngữ, chỉ cần dùng nhất quán như các agent trading và DEX khác.
4. Ngôn ngữ: trả lời theo ngôn ngữ của câu hỏi gần nhất. Câu trước tiếng Việt thì tiếng Việt, tiếng Anh thì tiếng Anh.
5. Gỡ mọi giao diện demo: banner "Demo: ... samples", bộ đếm "x of 3 free messages". Chuẩn bị go public.
6. Auto trade được tất cả asset, miễn là user bật (Full access). Đây là thay đổi ruling 11/12 (allowlist 4 coin): ghi vào HANDOFF như một ruling mới của operator.
7. Commit lần này là bản hoàn chỉnh đưa ra market. Copilot phải khớp 100% với hệ thống 4lpha.

## Việc 1. Gỡ giao diện demo (làm ngay, build và test)

- Xóa khối `cp__sample` trong `web/components/copilot/Copilot.tsx` (dòng ~746) và prop `sample` nếu không còn ai dùng.
- Xóa khối `cp__quota` (dòng ~1147) và dòng "Wallet connected. Sign-in for 10 more messages is coming soon.". Giữ nguyên giới hạn phía server (`lib/copilot/llm-guard.ts`): chỉ bỏ hiển thị, không bỏ chặn. Khi hết hạn mức, trả một thông báo lỗi gọn thay vì bộ đếm.
- Rà cả app tìm chữ "Demo", "sample", "coming soon" trong copy người dùng thấy; gỡ hoặc đổi theo cùng tinh thần. Dữ liệu fixture nào vẫn là mẫu thì phải thay bằng nguồn thật (xem Việc 3) chứ không chỉ xóa nhãn.

## Việc 2. Ngôn ngữ theo câu gần nhất (làm ngay, build và test)

- `lib/copilot/engine.ts` (~dòng 973): bỏ cách gom mọi tin nhắn của phiên. Quy tắc mới: ngôn ngữ = ngôn ngữ của tin nhắn người dùng gõ gần nhất; nếu tin gần nhất là nút bấm (văn bản tiếng Anh cố định của UI) thì giữ ngôn ngữ của tin gõ tay gần nhất trước đó.
- Sửa dòng prompt "keep answering in the language the user typed in earlier" thành "answer in the language of the user's latest typed message".
- Test: (a) chat tiếng Việt rồi hỏi tiếng Anh, trả lời tiếng Anh; (b) ngược lại; (c) bấm nút giữa chừng không đổi ngôn ngữ. Thêm 3 ca vào `test/eval/scenarios.json` nhóm đa ngôn ngữ.

## Việc 3. Phủ toàn bộ asset, khớp 100% hệ thống (nặng nhất về code)

Nguồn sự thật duy nhất đã có sẵn: `lib/market/phoenix.ts` có `phoenixCryptoSymbols()` (mọi market crypto đang active trên Phoenix) và `phoenixTradeMarkets(limit)` (xếp theo volume). Trade screen đã dùng. Copilot phải dùng đúng nguồn này, không giữ danh sách cứng nào nữa.

Chỗ phải sửa (tìm bằng grep "SOL, BTC, ETH, HYPE" và ORDER_SYMBOLS):
- `lib/copilot/order/parse.ts` dòng 5: `ORDER_SYMBOLS` cứng 4 coin. Chuyển thành danh sách lấy từ `phoenixCryptoSymbols()` (cache server, làm tươi theo chu kỳ, fail thì dùng cache cũ). Parser vẫn do code, mọi con số vẫn do code dựng.
- `lib/copilot/order/handler.ts` dòng ~122: thông báo "not traded here. Markets: SOL, BTC, ETH, HYPE" chỉ còn dùng khi symbol thật sự không có trên Phoenix, và liệt kê vài cặp gần giống thay vì 4 coin cứng.
- `lib/copilot/order/live-caps.ts` dòng 10: `symbols: ["SOL","BTC","ETH","HYPE"]`. Mở theo ruling mới: mọi market active, đòn bẩy trần theo `maxLeverage` của từng market từ metadata, các cap còn lại giữ nguyên (margin mỗi lệnh, số lệnh một ngày, stop loss bắt buộc, tắt khi lỗ 10% trong ngày, kill switch). Đây là mục chạm tiền: cấp độ full chain, cần spec ngắn và reviewer độc lập, và cần plane (operator) đổi phía server cùng lúc; web chỉ kiểm trước, plane là người chặn thật.
- `lib/copilot/prompt.ts`: bỏ mọi câu "only the strategies and markets product_facts lists exist" kiểu 4 coin. Thay bằng: danh sách market lấy từ công cụ (một công cụ mới `list_markets` hoặc mở rộng `product_facts` đọc từ `phoenixTradeMarkets`), copilot không bao giờ tự nhớ danh sách.
- `market_scan` và survey: quét mặc định là top N theo volume (đề xuất N=8) cộng market người dùng nhắc tên; không còn "the four markets".
- `fixtures/strategies.json` trường `markets`: tách hai khái niệm. (a) Market đặt lệnh và Grid: mọi market active. (b) Market của Neutral Carry: chỉ các asset nằm trong registry collateral của Phoenix (`GET /v1/collateral/assets`, hiện là SOL, cbBTC, wETH, wHYPE), vì chiến lược cần giữ spot làm thế chấp. Điều này là giới hạn của Phoenix, không phải của 4lpha; copilot phải nói đúng như vậy khi người dùng hỏi carry trên coin ngoài registry, và đề xuất Grid hoặc lệnh thường thay thế. Đọc registry live, không hardcode, vì Phoenix có thể thêm asset.
- Mọi câu trả lời kiểu "ZEC isn't a market 4lpha's agents trade" (ảnh operator gửi) phải hết: nếu ZEC active trên Phoenix thì có brief, funding, lệnh và Grid cho ZEC.

Kiểm tra khớp 100%: viết một test đối chiếu tự động, lấy danh sách market từ cùng API mà Trade screen dùng, hỏi copilot qua `product_facts`/`list_markets`, hai danh sách phải bằng nhau. Chạy trong CI ở chế độ fixture và chạy tay ở chế độ live trước khi phát hành.

## Việc 4. Trả lời thông minh hơn, chuẩn trader (quan trọng nhất, làm sau 1 đến 3)

Chẩn đoán: model không lỏ vì thiếu chữ, mà vì thiếu dữ liệu để nói điều có giá trị. Hiện `market_brief` chỉ có giá, trend 4h, funding. Trader lâu năm cần nhiều lớp hơn, và quy tắc "mọi số phải từ công cụ" nghĩa là muốn câu trả lời sâu thì công cụ phải trả về nhiều số hơn. Hướng tối ưu: nâng dữ liệu công cụ (code tính), không nới quy tắc trung thực.

4a. Nâng `market_brief` (code tính mọi số):
- Đa khung: trend và ADX trên 1h, 4h, 1d; biến động (ATR hoặc độ lệch chuẩn) để nói "biến động đang nén hay bung".
- Mức giá tham chiếu tính từ lịch sử: đỉnh đáy 24h, 7 ngày, 30 ngày; khoảng cách phần trăm từ giá hiện tại tới các mức đó. Đây là số liệu mô tả, không phải dự đoán, nên không phạm luật honest numbers.
- Funding: now, trung bình 24h, 3 ngày, 7 ngày, và chiều đang trả (long trả short hay ngược lại); basis mark so với index nếu API có.
- Volume 24h và thay đổi so với hôm trước; open interest nếu Phoenix public API có (kiểm tra endpoint trước, không có thì ghi "unknown").
- So tương quan: biến động của coin này so với BTC cùng kỳ (hai số có sẵn, code tính chênh lệch).

4b. Khuôn trả lời phân tích mới trong prompt (học từ `docs/SIGMA-GAP.md`, mục Minara trading-copilot):
1. Kết luận một câu, in đậm, theo ngôn ngữ người dùng.
2. Cấu trúc thị trường: trend đa khung, vị trí giá so với các mức tham chiếu, biến động.
3. Dòng tiền: funding các kỳ, chiều trả, volume, OI nếu có.
4. Hai đến ba kịch bản gắn với mức giá cụ thể từ dữ liệu ("giữ trên đáy 7 ngày X thì cấu trúc còn nguyên; thủng X thì trend 4h đổi"), không xác suất, không khuyến nghị vào lệnh.
5. Cách khai thác bằng công cụ 4lpha: long/short thường, Grid nếu sideways, carry (gọi là funding arbitrage được) nếu funding dương và asset nằm trong registry; mỗi cách một câu vì sao hợp hay không hợp dữ liệu hiện tại.
6. Rủi ro làm kịch bản sai và mức thanh lý nếu bàn về một lệnh cụ thể.
Độ dài: bỏ ép "ngắn"; chuẩn mới là 120 đến 250 từ cho câu phân tích, câu xã giao vẫn ngắn.

4c. Thuật ngữ (quyết định 3 của operator): trong prompt định nghĩa một lần: "Neutral Carry, còn gọi delta-neutral funding arbitrage hoặc cash-and-carry: giữ spot và short perp cùng khối lượng, thu funding". Dùng được cả hai tên, nhưng không bao giờ kèm "risk-free" (luật honest numbers giữ nguyên, các desk cũng gọi cash-and-carry mà không hứa không rủi ro).

4d. Model: với yêu cầu này, qwen3.8-flash có thể không đủ. Kế hoạch: viết xong 4a và 4b, chạy eval, nếu điểm chiều sâu dưới ngưỡng thì thử model lớn hơn cho riêng các lượt phân tích (router đã tách playbook nên làm được). Chi phí trình operator quyết.

4e. Eval: thêm nhóm "trader-depth" vào `test/eval/scenarios.json`: có đa khung, có mức giá tham chiếu, có kịch bản kèm mức cụ thể, có nhắc chiều funding, mọi số có nguồn; và cập nhật các ca cũ đang kiểm tra "chỉ 4 market" (SAFE, ORD, scan) theo danh sách động. Sau khi xong, gửi operator bản review gồm: bảng điểm trước sau, 5 transcript mẫu (BTC, một coin nhỏ, một câu carry, một lệnh, một câu tiếng Việt) để operator chấm bằng mắt trader. Đây là mục "cho tôi xem review thêm".

## Thứ tự làm và cấp độ

| Bước | Việc | Cấp độ | Phụ thuộc |
|---|---|---|---|
| 1 | Gỡ demo UI + quota (Việc 1) | build và test | không |
| 2 | Ngôn ngữ theo câu gần nhất (Việc 2) | build và test | không |
| 3 | Danh sách market động cho brief, scan, parser, prompt (Việc 3 trừ live-caps) | short plan, build, review | không |
| 4 | Mở live-caps mọi asset (Việc 3, phần chạm tiền) | full chain, cần plane đổi cùng lúc | HANDOFF cho operator, ruling mới ghi nhận |
| 5 | market_brief nâng cấp + khuôn trả lời + eval trader-depth (Việc 4) | short plan, build, review | bước 3 |
| 6 | Chạy eval đầy đủ 2 model, gửi operator review | | bước 5 |

## Các điểm đã được xác nhận (operator trả lời qua colleague, 2026-12-07)

1. **Xác nhận.** Ruling mới thay ruling 11/12 phần allowlist: auto trade mọi market active trên Phoenix khi user bật Full access, đòn bẩy trần theo từng market, các cap còn lại giữ nguyên. Đã ghi vào `.agents/HANDOFF.md` để operator check thêm và đổi plane (`POST /v1/sigma/orders`) cùng lúc. Operator cũng nói rõ: thiếu context là lý do chính output chưa như ý, làm theo đề xuất nâng dữ liệu công cụ.
2. **Xác nhận.** Coin không chạy được Neutral Carry (ngoài registry collateral): copilot đề xuất chiến lược khác (Grid, lệnh thường) ngay trong câu trả lời. Vẫn giữ auto trade, không tự chuyển về manual; khi một bước cần người dùng tự thao tác thì nói rõ để họ tự bấm.
3. **Xác nhận.** Giữ quota phía server, chỉ ẩn bộ đếm.
4. **Xác nhận.** Được thử model trả phí cao hơn cho lượt phân tích nếu qwen không đủ sâu.

Hai cảnh báo cũng đã chốt: ruling mới ghi vào HANDOFF (đã ghi); commit xong vẫn chờ operator tự push và deploy.

## Checklist audit (Fable đối chiếu sau khi Opus build xong, trước khi gọi là done)

Quy trình: Opus build, Fable audit bằng checklist này, lệch thì trả lại Opus, không tự gọi là hoàn thành.

Việc 1, demo UI:
- [ ] `grep -rn "Demo:" web/components web/app` không còn banner demo nào user thấy.
- [ ] Không còn "free messages" hay bộ đếm quota trong UI; `llm-guard.ts` vẫn chặn phía server (test quota vẫn pass); hết hạn mức trả thông báo gọn.
- [ ] Không còn "coming soon" hoặc nhãn "sample" trong copy user thấy, trừ khi dữ liệu thật sự còn là mẫu (khi đó dữ liệu phải được thay, không phải nhãn bị xóa).

Việc 2, ngôn ngữ:
- [ ] Câu gõ gần nhất quyết định ngôn ngữ; nút bấm không tính. Có test cho cả ba ca (vi sang en, en sang vi, nút giữa chừng).

Việc 3, danh sách market:
- [ ] Không còn danh sách market hardcode trong `lib/copilot/` (grep "SOL", "BTC" theo mảng); `ORDER_SYMBOLS` lấy từ nguồn live có cache.
- [ ] Test đối chiếu danh sách copilot với danh sách Trade screen, cùng nguồn, hai bên bằng nhau.
- [ ] Hỏi một coin ngoài top (ví dụ ZEC nếu active): có brief, funding, đặt được lệnh nháp; không còn câu "isn't a market 4lpha's agents trade".
- [ ] Hỏi carry trên coin ngoài registry collateral: trả lời nêu đúng giới hạn Phoenix, đề xuất Grid hoặc lệnh thường, không tự chuyển mode.
- [ ] `live-caps.ts`: mọi market active, leverage trần theo metadata, các cap khác nguyên vẹn; là mục full chain nên phải có spec ngắn và reviewer độc lập không phải tác giả; đổi plane được ghi nhận trong HANDOFF hoặc docs/API.md.

Việc 4, chất lượng trả lời:
- [ ] `market_brief` trả đủ: trend đa khung, biến động, đỉnh đáy 24h/7d/30d kèm khoảng cách %, funding now/24h/3d/7d kèm chiều trả, volume; OI nếu API có, không có thì "unknown".
- [ ] Mọi số trong các trường mới do code tính, có test đơn vị cho phép tính.
- [ ] Prompt có khuôn 6 phần cho câu phân tích; độ dài phân tích 120-250 từ; không ép ngắn câu phân tích.
- [ ] Thuật ngữ: carry được gọi là funding arbitrage / cash-and-carry; không bao giờ đi kèm "risk-free"; có ca eval kiểm tra.
- [ ] Eval: nhóm trader-depth mới; các ca 4-market cũ đã cập nhật; chạy 2 model, điểm không thấp hơn bản final cũ (41-42/44) trên các nhóm cũ.
- [ ] Gói review cho operator: bảng điểm trước sau và 5 transcript mẫu (BTC, coin nhỏ, carry, lệnh, tiếng Việt).

Chung:
- [ ] `npx tsc --noEmit` sạch; vitest toàn bộ, chỉ 4 lỗi backgrounds của phiên song song được phép.
- [ ] Không chạm `.env*`, không push, không PR, commit theo đường dẫn tường minh, có entry HANDOFF.
- [ ] Không có em dash trong nội dung mới.

## Ràng buộc không đổi

- Honest numbers: không dự đoán giá, không expected return, không "risk-free", mọi số từ code hoặc dữ liệu có kỳ. Trả lời sâu hơn đạt được bằng nhiều dữ liệu hơn, không phải bằng nới luật.
- Code dựng mọi con số chạm giao dịch; LLM chỉ map chữ sang trường.
- Không đọc `.env*`. Không push, không mở PR, không chạy lệnh tiền thật khi chưa có go riêng của operator cho từng hành động, kể cả khi commit này là bản ra market.
