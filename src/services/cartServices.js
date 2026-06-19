// cartServices.js

export function addTocart(cart, product) {
    const isExisting = cart.some(item => item.id === product.id);
    if (isExisting) {
        return cart.map(item =>
            item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
        );
    }
    return [
        ...cart,
        { ...product, quantity: 1 }
    ];
}

//cập nhật sl

export function updateQuantity(cart, productId, newQty) {
    return cart.map(item =>
        item.id === productId
            ? { ...item, quantity: Math.max(1, newQty) }
            : item
    );
}
//xoá sp
export function removeItem(cart, productId) {
    return cart.filter(item => item.id !== productId);
}
export function getTotalPrice(cart) {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}