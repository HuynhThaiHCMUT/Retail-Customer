import { forwardRef, useImperativeHandle } from 'react'
import { useGetProductQuery } from '../../services/api'
import getImageUrl from '../../utils/get-image'
import { useAppDispatch } from '../../store/hooks'
import {
  type OrderProductItemDto,
  removeItem,
  updateQuantity,
  updateUnit,
} from '../../store/order'
import { Trash, Minus, Plus } from 'lucide-react' // replace with @tamagui/lucide-icons if you prefer

import './OrderProductItem.css'
import type { UnitDto } from '../../dto/unit.dto'
import { useDialog } from '../Dialog/Dialog'

export interface OrderProductItemProps {
  item: OrderProductItemDto
  editable?: boolean
  onOpen?: (id: string) => void
  onDelete?: (id: string) => void
}

export interface OrderProductItemRef {
  close: () => void
}

export const OrderProductItem = forwardRef<
  OrderProductItemRef,
  OrderProductItemProps
>(({ item, editable = false, onOpen, onDelete }, ref) => {
  const dispatch = useAppDispatch()
  const { data: product } = useGetProductQuery(item.id)
  const { confirm } = useDialog()

  const handleDelete = async (id: string) => {
    const confirmed = await confirm(
      'Bạn có chắc chắn muốn xóa sản phẩm này khỏi đơn hàng?',
      'Xác nhận xóa sản phẩm'
    )
    if (confirmed) {
      dispatch(removeItem({ id: item.id, unit: item.unit }))
      onDelete?.(id)
    }
  }

  useImperativeHandle(ref, () => ({
    close: () => {},
  }))

  const setUnit = (unit: string) => {
    if (product) {
      let unitPrice = product.price
      if (product.baseUnit !== unit) {
        const foundUnit = product.units?.find((u: UnitDto) => u.name === unit)
        if (foundUnit) {
          unitPrice = foundUnit.price
        }
      }
      if (unitPrice !== item.price || unit !== item.unit) {
        dispatch(
          updateUnit({
            id: item.id,
            oldUnit: item.unit,
            newUnit: unit,
            price: unitPrice,
          })
        )
      }
    }
  }

  const formatCurrency = (v: number | string) => {
    const n = typeof v === 'number' ? v : Number(v) || 0
    return new Intl.NumberFormat('vi-VN').format(n) + ' đ'
  }

  if (!product) return null

  return (
    <div className="opi-root" data-editable={editable ? 'true' : 'false'}>
      <div className="opi-row" onClick={() => onOpen?.(item.id)}>
        {product.pictures && product.pictures.length > 0 && (
          <img
            className="opi-image"
            src={getImageUrl(product.pictures[0])}
            alt={product.name}
          />
        )}

        <div className="opi-content">
          <div className="opi-top">
            <div className="opi-name" title={product.name}>
              {product.name}
            </div>
            <div className="opi-total">{formatCurrency(item.total)}</div>
          </div>

          <div className="opi-bottom">
            <div className="opi-unit-price">{formatCurrency(item.price)}</div>

            {editable ? (
              <>
                <div className="opi-unit-container">
                  {product.baseUnit &&
                    (product.units && product.units.length > 0 ? (
                      <select
                        className="opi-select"
                        value={item.unit}
                        onChange={(e) => setUnit(e.target.value)}
                      >
                        <option value={product.baseUnit}>{product.baseUnit}</option>
                        {product.units?.map((u: UnitDto) => (
                          <option key={u.name} value={u.name}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="opi-base-unit">{product.baseUnit}</div>
                    ))
                  }
                </div>

                <button
                  type="button"
                  className="opi-icon-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    dispatch(
                      updateQuantity({
                        id: item.id,
                        unit: item.unit,
                        delta: -1,
                      })
                    )
                  }}
                  aria-label="Decrease quantity"
                >
                  <Minus size={12} />
                </button>

                <div className="opi-quantity">{item.quantity}</div>

                <button
                  type="button"
                  className="opi-icon-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    dispatch(
                      updateQuantity({
                        id: item.id,
                        unit: item.unit,
                        delta: 1,
                      })
                    )
                  }}
                  aria-label="Increase quantity"
                >
                  <Plus size={12} />
                </button>
              </>
            ) : (
              <>
                <div className="opi-base-unit">{item.unit}</div>
                <div className="opi-quantity">x {item.quantity}</div>
              </>
            )}
          </div>
        </div>

        {editable && (
          <button
            type="button"
            className="opi-delete-btn"
            onClick={(e) => {
              e.stopPropagation()
              handleDelete(item.id)
            }}
            aria-label="Remove item"
            title="Remove"
          >
            <Trash />
          </button>
        )}
      </div>
    </div>
  )
})

export default OrderProductItem
