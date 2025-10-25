module.exports = (sequelize, DataTypes) => {
    const SubmissionConfirmation = sequelize.define('SubmissionConfirmation', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        confirmedBy: { type: DataTypes.INTEGER, allowNull: false },
        step: { type: DataTypes.INTEGER, defaultValue: 0 },
        status: { type: DataTypes.ENUM('pending', 'confirmed', 'rejected'), defaultValue: 'pending' }
    }, { timestamps: true });
    return SubmissionConfirmation;
};
