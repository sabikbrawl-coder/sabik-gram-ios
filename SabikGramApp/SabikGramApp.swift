import SwiftUI
import UIKit

@main
struct SabikGramApp: App {
    @StateObject private var settings = ThemeSettings()

    var body: some Scene {
        WindowGroup {
            RootView(settings: settings)
        }
    }
}

struct RootView: View {
    @ObservedObject var settings: ThemeSettings
    @StateObject private var model = WebViewModel()
    @State private var showPanel = false

    private var accent: Color {
        Color(hex: settings.effectiveAccentHex)
    }

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .bottom) {
                TelegramWebView(settings: settings, model: model)
                    .ignoresSafeArea()

                if !model.hasLoadedOnce, model.errorMessage == nil {
                    SplashView(accent: accent)
                        .transition(.opacity)
                }

                if let message = model.errorMessage {
                    ErrorView(message: message, accent: accent) {
                        model.reload()
                    }
                    .transition(.opacity)
                }

                if model.isLoading && model.hasLoadedOnce && model.errorMessage == nil {
                    loadingBar
                        .transition(.opacity)
                }

                if showPanel {
                    Color.black.opacity(0.5)
                        .ignoresSafeArea()
                        .onTapGesture { closePanel() }
                        .transition(.opacity)

                    CustomizationPanel(settings: settings, isPresented: $showPanel) {
                        model.reload()
                    }
                    .frame(maxHeight: geo.size.height * 0.84)
                    .transition(.move(edge: .bottom))
                } else if model.errorMessage == nil {
                    FloatingButton(settings: settings, containerSize: geo.size) {
                        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
                        withAnimation(.spring(response: 0.36, dampingFraction: 0.86)) {
                            showPanel = true
                        }
                    }
                }
            }
        }
        .background(Color(hex: "#070812").ignoresSafeArea())
        .sheet(item: $model.activeSheet) { sheet in
            switch sheet {
            case .safari(let url):
                SafariView(url: url)
                    .ignoresSafeArea()
            case .share(let url):
                ActivityView(items: [url])
            }
        }
        .preferredColorScheme(preferredScheme)
    }

    private var loadingBar: some View {
        VStack(spacing: 0) {
            GeometryReader { bar in
                ZStack(alignment: .leading) {
                    Color.clear
                    Capsule()
                        .fill(LinearGradient(colors: [Color(hex: "#00e5ff"), Color(hex: "#ff2d95")], startPoint: .leading, endPoint: .trailing))
                        .frame(width: max(8, bar.size.width * CGFloat(min(max(model.progress, 0.03), 1.0))), height: 2.5)
                }
            }
            .frame(height: 2.5)
            Spacer()
        }
        .allowsHitTesting(false)
    }

    /// Для темы «Telegram» следуем системной схеме, для остальных — фиксируем светлую/тёмную,
    /// чтобы Web K и строка состояния согласованно выбирали оформление.
    private var preferredScheme: ColorScheme? {
        switch settings.config.theme {
        case "tg":
            return nil
        case "light":
            return .light
        default:
            return .dark
        }
    }

    private func closePanel() {
        withAnimation(.easeInOut(duration: 0.22)) {
            showPanel = false
        }
    }
}

struct SplashView: View {
    let accent: Color
    @State private var pulse = false

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color(hex: "#0a0720"), Color(hex: "#070812"), Color(hex: "#03101a")],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            VStack(spacing: 18) {
                ZStack {
                    RoundedRectangle(cornerRadius: 30, style: .continuous)
                        .fill(
                            LinearGradient(
                                colors: [Color(hex: "#7c4dff"), Color(hex: "#ff2d95"), Color(hex: "#00e5ff")],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: 104, height: 104)
                        .shadow(color: accent.opacity(pulse ? 0.85 : 0.4), radius: pulse ? 34 : 20, x: 0, y: 8)
                    Text("S")
                        .font(.system(size: 58, weight: .black, design: .rounded))
                        .foregroundColor(.white)
                        .shadow(color: .black.opacity(0.3), radius: 3, x: 0, y: 2)
                }
                .scaleEffect(pulse ? 1.03 : 1.0)

                VStack(spacing: 6) {
                    Text("Сабик Грам")
                        .font(.system(size: 30, weight: .heavy, design: .rounded))
                        .foregroundColor(.white)
                    Text("Загружаем Telegram…")
                        .font(.system(size: 14, weight: .medium))
                        .foregroundColor(.white.opacity(0.55))
                }

                ProgressView()
                    .progressViewStyle(.circular)
                    .tint(accent)
                    .scaleEffect(1.1)
                    .padding(.top, 6)
            }
            .padding(30)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .onAppear {
            withAnimation(.easeInOut(duration: 1.3).repeatForever(autoreverses: true)) {
                pulse = true
            }
        }
    }
}

struct ErrorView: View {
    let message: String
    let accent: Color
    let onRetry: () -> Void

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color(hex: "#0a0720"), Color(hex: "#070812"), Color(hex: "#03101a")],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            VStack(spacing: 16) {
                ZStack {
                    Circle()
                        .fill(Color.white.opacity(0.06))
                        .frame(width: 88, height: 88)
                    Image(systemName: "wifi.exclamationmark")
                        .font(.system(size: 36, weight: .semibold))
                        .foregroundColor(accent)
                }

                Text("Нет связи с Telegram")
                    .font(.system(size: 22, weight: .bold, design: .rounded))
                    .foregroundColor(.white)

                Text(message)
                    .font(.system(size: 14, weight: .medium))
                    .foregroundColor(.white.opacity(0.62))
                    .multilineTextAlignment(.center)
                    .lineSpacing(3)
                    .padding(.horizontal, 12)

                Button(action: onRetry) {
                    HStack(spacing: 8) {
                        Image(systemName: "arrow.clockwise")
                        Text("Повторить")
                    }
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundColor(.white)
                    .padding(.horizontal, 28)
                    .padding(.vertical, 13)
                    .background(
                        Capsule()
                            .fill(LinearGradient(colors: [accent, Color(hex: "#7c4dff")], startPoint: .leading, endPoint: .trailing))
                    )
                    .shadow(color: accent.opacity(0.45), radius: 16, x: 0, y: 6)
                }
                .buttonStyle(.plain)
                .padding(.top, 6)

                Text("Проверьте интернет или включите VPN, если Telegram недоступен в вашем регионе.")
                    .font(.system(size: 12))
                    .foregroundColor(.white.opacity(0.38))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 26)
                    .padding(.top, 8)
            }
            .padding(24)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

/// Перетаскиваемая круглая кнопка открытия панели кастомизации.
struct FloatingButton: View {
    @ObservedObject var settings: ThemeSettings
    let containerSize: CGSize
    let onTap: () -> Void

    @State private var savedCenter: CGPoint?
    @State private var dragTranslation: CGSize = .zero
    @State private var isDragging = false

    private let diameter: CGFloat = 54

    private var accent: Color {
        Color(hex: settings.effectiveAccentHex)
    }

    private var margin: CGFloat {
        diameter / 2 + 8
    }

    private var defaultCenter: CGPoint {
        CGPoint(
            x: max(margin + 4, containerSize.width - diameter / 2 - 12),
            y: max(margin + 8, containerSize.height * 0.42)
        )
    }

    var body: some View {
        GeometryReader { _ in
            let base = savedCenter ?? defaultCenter
            let current = clamped(CGPoint(x: base.x + dragTranslation.width, y: base.y + dragTranslation.height))

            ZStack {
                Circle()
                    .fill(
                        LinearGradient(
                            colors: [Color(hex: "#7c4dff"), accent, Color(hex: "#00e5ff")],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(width: diameter, height: diameter)
                    .shadow(color: accent.opacity(isDragging ? 0.9 : 0.6), radius: isDragging ? 20 : 13, x: 0, y: 5)

                Circle()
                    .strokeBorder(Color.white.opacity(0.35), lineWidth: 1)
                    .frame(width: diameter, height: diameter)

                Image(systemName: "paintpalette.fill")
                    .font(.system(size: 22, weight: .semibold))
                    .foregroundColor(.white)
                    .shadow(color: .black.opacity(0.35), radius: 2, x: 0, y: 1)
            }
            .scaleEffect(isDragging ? 1.1 : 1.0)
            .position(current)
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { value in
                        if !isDragging {
                            let distance = hypot(value.translation.width, value.translation.height)
                            if distance > 6 {
                                isDragging = true
                            }
                        }
                        if isDragging {
                            dragTranslation = value.translation
                        }
                    }
                    .onEnded { value in
                        if isDragging {
                            let candidate = CGPoint(x: base.x + value.translation.width, y: base.y + value.translation.height)
                            savedCenter = clamped(candidate)
                            dragTranslation = .zero
                            isDragging = false
                        } else {
                            dragTranslation = .zero
                            isDragging = false
                            onTap()
                        }
                    }
            )
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func clamped(_ point: CGPoint) -> CGPoint {
        let minX = margin
        let maxX = max(minX, containerSize.width - margin)
        let minY = margin
        let maxY = max(minY, containerSize.height - margin)
        return CGPoint(
            x: min(maxX, max(minX, point.x)),
            y: min(maxY, max(minY, point.y))
        )
    }
}
