import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import HomeCarousel from '../app/components/HomeCarousel';

describe('HomeCarousel', () => {
  it('hiển thị đủ 3 slide với CSS scroll-snap và có mã BREW10', () => {
    render(<HomeCarousel />);

    const slides = screen.getAllByRole('article');
    expect(slides).toHaveLength(3);

    // Slide 1: giới thiệu quán BrewLite
    const aboutSlide = screen.getByTestId('carousel-slide-about');
    expect(within(aboutSlide).getByText(/BrewLite/)).toBeInTheDocument();

    // Slide 2: món nổi bật trong menu, không hiện giá hay tồn kho/còn-hết
    const featuredSlide = screen.getByTestId('carousel-slide-featured');
    expect(within(featuredSlide).getByText(/Cà phê sữa đá/)).toBeInTheDocument();
    expect(within(featuredSlide).getByText(/Trà đào cam sả/)).toBeInTheDocument();
    expect(within(featuredSlide).queryByText(/tồn kho|còn lại|hết hàng|tạm hết/i)).not.toBeInTheDocument();
    expect(within(featuredSlide).queryByText(/\d+\.?000\s*đ/i)).not.toBeInTheDocument();

    // Slide 3: khuyến mãi BREW10, chỉ thông tin không có nút gọi API
    const promoSlide = screen.getByTestId('carousel-slide-promo');
    expect(within(promoSlide).getByText('BREW10')).toBeInTheDocument();
    expect(within(promoSlide).getByText(/10%, tối đa 15\.000đ/i)).toBeInTheDocument();
    expect(within(promoSlide).queryByRole('button')).not.toBeInTheDocument();

    // Kiểm tra class CSS scroll-snap trên track và slide
    const track = aboutSlide.parentElement;
    expect(track?.className).toContain('snap-x');
    expect(track?.className).toContain('snap-mandatory');
    expect(aboutSlide.className).toContain('snap-start');
  });

  it('chuyển slide khi bấm nút trái/phải và chấm tròn với aria-label tiếng Việt', async () => {
    const user = userEvent.setup();
    render(<HomeCarousel />);

    const dot1 = screen.getByRole('button', { name: 'Chuyển đến slide 1' });
    const dot2 = screen.getByRole('button', { name: 'Chuyển đến slide 2' });
    const dot3 = screen.getByRole('button', { name: 'Chuyển đến slide 3' });
    const prevBtn = screen.getByRole('button', { name: 'Slide trước' });
    const nextBtn = screen.getByRole('button', { name: 'Slide tiếp theo' });

    expect(dot1).toHaveAttribute('aria-current', 'true');

    await user.click(nextBtn);
    expect(dot2).toHaveAttribute('aria-current', 'true');
    expect(dot1).not.toHaveAttribute('aria-current');

    await user.click(dot3);
    expect(dot3).toHaveAttribute('aria-current', 'true');

    await user.click(prevBtn);
    expect(dot2).toHaveAttribute('aria-current', 'true');
  });
});
