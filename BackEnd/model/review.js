

const db = require("./databaseConfig");

const reviewDB = {
  // Add Review using parameterized queries
  addReview: (userid, rating, review, productid, callback) => { 
    const dbConn = db.getConnection();
    dbConn.connect(err => {
      if (err) {
        logger.error('DB connection error in addReview: ' + err.message); 
        return callback(err, null);
      }

      const sql = `
        INSERT INTO reviews (userid, rating, review, productid) 
        VALUES (?, ?, ?, ?);
      `;
      const params = [userid, rating, review, productid];

      dbconn.query(sql, params, (err, results) => { 
        dbconn.end();

        if (err) {
          logger.error('DB query error in addReview: ' + err.message);
        }

      callback(err, results);
    });
  });
},

  //Retrieves all the reviews of a particular product
  getProductReview: (productid, callback) => {

    //Connects
    var dbConn = db.getConnection();
    dbConn.connect(function (err) {

      //Return error
      if (err) {

        return callback(err, null)

      } else {

        //Sql query
        dbConn.query(`
        select reviewid, productid, u.userid, username, rating, review, r.created_at
        from reviews r, user u 
        where productid=?
        and r.userid = u.userid;`, [productid], function (err, results) {

          //End connection
          dbConn.end();

          if (err)
            console.log(err)

          return callback(err, results)
        });

      }

    });


  },

  //Delete Review
  deleteReview: (reviewid, userid, callback) => {

    //Connects
    var dbConn = db.getConnection();
    dbConn.connect(function (err) {

      //Return error
      if (err) {

        return callback(err, null)

      } else {

        //Sql query
        dbConn.query(`delete from reviews where reviewid = ? and userid = ?;`,
           [reviewid, userid], function (err, results) {

          //End connection
          dbConn.end();

          if (err)
            console.log(err)

          return callback(err, results)
        });

      }

    });


  },

};

module.exports = reviewDB;