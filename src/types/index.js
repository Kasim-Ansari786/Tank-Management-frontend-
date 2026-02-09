import PropTypes from 'prop-types';

export const TankSchema = {
  id: '',
  tankNumber: '',
  capacity: 0,
  currentLevel: 0,
  location: '',
  createdAt: new Date(),
  updatedAt: new Date()
};

export const TankerSchema = {
  id: '',
  tankerNumber: '',
  capacity: 0,
  owner: '',
  createdAt: new Date()
};

export const TankPropType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  tankNumber: PropTypes.string.isRequired,
  capacity: PropTypes.number.isRequired,
  currentLevel: PropTypes.number.isRequired,
  location: PropTypes.string,
  createdAt: PropTypes.instanceOf(Date),
  updatedAt: PropTypes.instanceOf(Date)
});

export const TankerPropType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  tankerNumber: PropTypes.string.isRequired,
  capacity: PropTypes.number.isRequired,
  owner: PropTypes.string,
  createdAt: PropTypes.instanceOf(Date)
});

export const DriverPropType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  contactNumber: PropTypes.string.isRequired,
  licenseNumber: PropTypes.string,
  createdAt: PropTypes.instanceOf(Date)
});

export const ReceiverPropType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  contactNumber: PropTypes.string
});

export const WaterDeliveryPropType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  tankId: PropTypes.string.isRequired,
  tankerId: PropTypes.string.isRequired,
  driverId: PropTypes.string.isRequired,
  receiverId: PropTypes.string.isRequired,
  quantity: PropTypes.number.isRequired,
  deliveryDate: PropTypes.instanceOf(Date),
  deliveryTime: PropTypes.string,
  createdAt: PropTypes.instanceOf(Date)
});

export const UserPropType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  email: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  role: PropTypes.oneOf(['admin', 'user'])
});